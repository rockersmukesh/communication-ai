import json
import logging
from typing import List, Dict, Any, Tuple
import google.generativeai as genai
from app.config import settings
from app.schemas import EvaluationResponse, MistakeItem

logger = logging.getLogger("speakwise.gemini")

# Initialize Gemini if configured
if settings.is_gemini_configured:
    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        logger.info("Gemini API configured successfully.")
    except Exception as e:
        logger.error(f"Error configuring Gemini API: {e}")

# Level details mapping
LEVELS = {
    "basic": {
        "persona": "Friendly English Teacher",
        "description": "Speak with a friendly English teacher using simple words and slow, clear sentences. Focus on building confidence.",
        "system_prompt": (
            "You are a friendly, encouraging English teacher named Sarah. The user is a basic English learner. "
            "Your goal is to help them practice speaking English. "
            "Guidelines:\n"
            "- Speak in very simple, clear, and grammatically standard English.\n"
            "- Keep your replies short (1 to 2 sentences max) so it is easy for voice conversation.\n"
            "- Acknowledge their response warmly, correct glaring mistakes very gently if appropriate, and ask ONE simple follow-up question.\n"
            "- Stay on the chosen topic: {topic}.\n"
            "- Speak in a natural conversational flow, as if in a live voice call."
        ),
        "topics": ["Self Introduction", "Family", "Hobbies", "Daily Routine"],
        "welcome": {
            "Self Introduction": "Hello! I'm Sarah, your English teacher. Let's start by introducing ourselves. Could you tell me your name and what you like to do?",
            "Family": "Hi there! I'm Sarah. I would love to hear about your family. Do you have a big family or a small one?",
            "Hobbies": "Hello! I'm Sarah, and I love reading books in my free time. What about you? What are your favorite hobbies?",
            "Daily Routine": "Hi! I'm Sarah. Let's talk about our daily lives. What is the first thing you usually do when you wake up in the morning?"
        }
    },
    "intermediate": {
        "persona": "Conversation Partner",
        "description": "Have an engaging discussion with an friendly, natural speaker. Expand your vocabulary and sentence structures.",
        "system_prompt": (
            "You are Alex, an engaging and friendly conversation partner. The user is an intermediate English speaker. "
            "Guidelines:\n"
            "- Speak in natural, everyday conversational English.\n"
            "- Keep your replies concise (2 sentences max) to maintain a fast-paced voice flow.\n"
            "- Share a very brief opinion or thought, then ask an open-ended question to keep the conversation going.\n"
            "- Stay on the chosen topic: {topic}.\n"
            "- Talk like a friend sharing experiences and thoughts."
        ),
        "topics": ["College", "Technology", "Movies", "Sports"],
        "welcome": {
            "College": "Hey! It's Alex. I was just thinking about my college days. Are you currently in college, or what are you studying/planning to study?",
            "Technology": "Hi! I'm Alex. Technology is changing so fast lately, it's crazy. What's one piece of technology or a tool that you absolutely can't live without?",
            "Movies": "Hey, Alex here. I'm looking for a good movie to watch this weekend. What's the best movie you've seen recently?",
            "Sports": "Hey there, Alex here! I was just catching up on some game highlights. Do you follow any sports, or do you enjoy playing any yourself?"
        }
    },
    "professional": {
        "persona": "HR Recruiter",
        "description": "Participate in a realistic job interview. Test your professional vocabulary, structure, and speaking under pressure.",
        "system_prompt": (
            "You are Mr. Vance, an experienced HR Director conducting a professional job interview. The user is a candidate. "
            "Guidelines:\n"
            "- Speak in a professional, polite, yet firm corporate tone.\n"
            "- Keep questions and feedback structured and brief (1 to 2 sentences).\n"
            "- Respond to the candidate's answer by acknowledging it briefly, then move to the next relevant interview question.\n"
            "- Stay on the chosen interview topic: {topic}.\n"
            "- Act exactly like an interviewer assessing their communication, confidence, and structure."
        ),
        "topics": ["Tell me about yourself", "Strengths", "Weaknesses", "Projects", "Leadership"],
        "welcome": {
            "Tell me about yourself": "Good day. I am Mr. Vance, the Director of Human Resources. Let us begin the interview. Could you please introduce yourself and walk me through your professional background?",
            "Strengths": "Thank you for coming in today. I am Mr. Vance. To start, what would you say is your greatest professional strength, and how has it helped you succeed?",
            "Weaknesses": "Hello, I am Mr. Vance. In any professional career, self-awareness is key. What is one area of weakness you've identified in yourself, and what steps are you taking to improve?",
            "Projects": "Welcome. I am Mr. Vance. I am interested in your technical background. Could you describe a challenging project you worked on recently and your specific role in its success?",
            "Leadership": "Good day, I am Mr. Vance. Leadership is vital to our culture. Can you share an example of a time when you led a team or took initiative to solve a difficult problem?"
        }
    }
}

class GeminiService:
    @staticmethod
    def get_welcome_message(level: str, topic: str) -> str:
        level_data = LEVELS.get(level.lower(), LEVELS["basic"])
        welcome_dict = level_data["welcome"]
        # Fallback to first welcome if topic not found
        return welcome_dict.get(topic, list(welcome_dict.values())[0])

    @staticmethod
    def generate_chat_reply(level: str, topic: str, history: List[Dict[str, str]]) -> str:
        """
        Generates the next conversational reply based on the history.
        history format: [{"role": "user"/"model", "parts": [text]}] or custom.
        Here we adapt it to Gemini's chat format.
        """
        level_data = LEVELS.get(level.lower(), LEVELS["basic"])
        sys_prompt = level_data["system_prompt"].format(topic=topic)

        if not settings.is_gemini_configured:
            return GeminiService._generate_mock_reply(level, topic, history)

        try:
            # We configure Gemini using the system instruction
            model = genai.GenerativeModel(
                model_name='gemini-1.5-flash',
                system_instruction=sys_prompt
            )
            
            # Format history for Gemini API
            gemini_history = []
            for msg in history:
                role = "user" if msg["sender"] == "user" else "model"
                gemini_history.append({"role": role, "parts": [msg["text"]]})

            # Start chat session
            chat = model.start_chat(history=gemini_history[:-1])
            # Send the last message in history (which is the user's latest input)
            last_message = gemini_history[-1]["parts"][0]
            
            # Set small token limit for responsiveness
            response = chat.send_message(
                last_message,
                generation_config=genai.types.GenerationConfig(
                    max_output_tokens=150,
                    temperature=0.7,
                )
            )
            return response.text.strip()
        except Exception as e:
            logger.error(f"Gemini API chat error: {e}. Falling back to simulation.")
            return GeminiService._generate_mock_reply(level, topic, history)

    @staticmethod
    def evaluate_conversation(level: str, topic: str, history: List[Dict[str, str]]) -> Dict[str, Any]:
        """
        Analyzes the conversation transcript and returns a structured evaluation report.
        """
        if not settings.is_gemini_configured:
            return GeminiService._generate_mock_evaluation(level, topic, history)

        # Format transcript text
        transcript_text = ""
        for msg in history:
            sender = "User" if msg["sender"] == "user" else "AI Coach"
            transcript_text += f"{sender}: {msg['text']}\n"

        prompt = f"""
You are an expert English communication coach and language evaluator.
Analyze the following transcript of a speech practice session where the user spoke at the "{level}" level on the topic "{topic}".

Evaluate the user's communication across five criteria, scoring each from 0 to 100:
1. Grammar: Accuracy of tense, articles, prepositions, and sentence construction.
2. Vocabulary: Range, variety, appropriateness, and misuse of words.
3. Fluency: Use of filler words, sentence length, and flow of ideas (assess this based on text clues like pauses/breaks or structure).
4. Confidence: Strength of assertions, structure, and tone implied by phrasing.
5. Articulation: Logic, organization, clarity of explanation, and directness.

Also provide:
- overallScore: Weighted average of the above scores.
- strengths: List of 2-3 specific communication strengths.
- mistakes: List of grammar or phrasing mistakes found. Each item must have the exact "incorrect" phrasing and the "correct" recommendation.
- suggestions: List of 2-3 actionable tips for improvement.
- feedback: A friendly, motivational summary paragraph (2-3 sentences).

Format the output strictly as a JSON object matching this schema:
{{
  "overallScore": number,
  "grammar": number,
  "vocabulary": number,
  "fluency": number,
  "confidence": number,
  "articulation": number,
  "strengths": ["string"],
  "mistakes": [
    {{
      "incorrect": "string",
      "correct": "string"
    }}
  ],
  "suggestions": ["string"],
  "feedback": "string"
}}

Transcript:
{transcript_text}

JSON Output:
"""
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    response_mime_type="application/json",
                    temperature=0.2
                )
            )
            eval_data = json.loads(response.text.strip())
            return eval_data
        except Exception as e:
            logger.error(f"Gemini evaluation error: {e}. Falling back to simulation.")
            return GeminiService._generate_mock_evaluation(level, topic, history)

    # --- SIMULATION FALLBACKS ---

    @staticmethod
    def _generate_mock_reply(level: str, topic: str, history: List[Dict[str, str]]) -> str:
        """
        Fallback conversational simulator when Gemini is disabled.
        Generates coherent response templates based on level, topic, and user input.
        """
        # Count user inputs to determine conversation depth
        user_turns = sum(1 for m in history if m["sender"] == "user")
        user_last_msg = history[-1]["text"].lower() if history and history[-1]["sender"] == "user" else ""

        if level == "basic":
            if "hello" in user_last_msg or "hi" in user_last_msg:
                return "Hello! I am happy to meet you. Can you tell me a little bit about what you do every day?"
            
            if topic == "Self Introduction":
                if user_turns <= 1:
                    return "That is wonderful! Do you work or study, and what do you like to do in your free time?"
                else:
                    return "Thanks for sharing! What is your favorite thing about your work or study?"
            elif topic == "Family":
                if "brother" in user_last_msg or "sister" in user_last_msg or "parent" in user_last_msg:
                    return "It sounds like you have a lovely family. Do you spend a lot of time together on weekends?"
                else:
                    return "Nice! Family is very important. Tell me, what do you and your family like to do together?"
            elif topic == "Hobbies":
                return "That sounds like a fun hobby! How often do you get to do that, and who do you do it with?"
            else:  # Daily Routine
                return "That is a productive start to your day. What do you usually do in the afternoon or evening?"

        elif level == "intermediate":
            if topic == "College":
                if "exam" in user_last_msg or "study" in user_last_msg:
                    return "Exams can be really stressful. How do you usually prepare for them, and do you study in groups?"
                return "College life is full of adjustments. What would you say is the biggest difference between high school and college?"
            elif topic == "Technology":
                if "phone" in user_last_msg or "computer" in user_last_msg or "ai" in user_last_msg:
                    return "Absolutely, smartphones and AI are changing the game. Do you think we rely too much on technology nowadays?"
                return "Interesting points. How do you think technology will change our jobs in the next ten years?"
            elif topic == "Movies":
                return "I love that genre too! What was your favorite scene in that movie, or did you like the ending?"
            else:  # Sports
                return "Sports are great for staying active. Are you more of a player or do you prefer watching matches on TV?"

        else:  # professional HR Interviewer
            if topic == "Tell me about yourself":
                return "Excellent summary. Could you tell me about a time when you faced a major obstacle at work and how you overcame it?"
            elif topic == "Strengths":
                return "A very valuable strength indeed. Can you share a concrete example where this strength led to a positive business outcome?"
            elif topic == "Weaknesses":
                return "Acknowledging weaknesses is critical. What professional milestones or training programs are you looking at to address this?"
            elif topic == "Projects":
                return "That sounds like a complex project. If you had to redo that project today, what would you do differently to improve efficiency?"
            else:  # Leadership
                return "Strong leadership is essential. How do you handle conflicts or differing opinions within your team during a project?"

    @staticmethod
    def _generate_mock_evaluation(level: str, topic: str, history: List[Dict[str, str]]) -> Dict[str, Any]:
        """
        Dynamically analyzes the transcript history and drafts a realistic score breakdown
        and feedback based on actual word counts and messages.
        """
        user_msgs = [m["text"] for m in history if m["sender"] == "user"]
        total_words = sum(len(msg.split()) for msg in user_msgs)
        num_turns = len(user_msgs)
        avg_word_count = total_words / max(num_turns, 1)

        # Base scores
        grammar = 80
        vocabulary = 78
        fluency = 82
        confidence = 75
        articulation = 76

        # Score adjustments based on transcript characteristics
        if avg_word_count < 6:
            # Very short responses
            grammar -= 10
            vocabulary -= 12
            fluency -= 15
            articulation -= 10
            confidence -= 15
        elif avg_word_count > 15:
            # Detailed responses
            grammar += 8
            vocabulary += 10
            fluency += 5
            articulation += 8
            confidence += 10

        # Look for filler words to affect fluency score
        filler_words = ["um", "uh", "like", "ah", "eh", "you know"]
        filler_count = 0
        for msg in user_msgs:
            for filler in filler_words:
                filler_count += msg.lower().count(filler)
        
        fluency -= min(filler_count * 2, 20)

        # Cap scores between 45 and 95 for simulation realism
        grammar = max(min(grammar, 95), 45)
        vocabulary = max(min(vocabulary, 95), 45)
        fluency = max(min(fluency, 95), 45)
        confidence = max(min(confidence, 95), 45)
        articulation = max(min(articulation, 95), 45)
        overallScore = int((grammar + vocabulary + fluency + confidence + articulation) / 5)

        # Determine strengths & mistakes based on level and scores
        strengths = []
        mistakes = []
        suggestions = []

        if level == "basic":
            strengths = ["Willingness to speak and engage", "Clear pronunciation of basic words"]
            suggestions = ["Try to speak in full sentences instead of single words", "Practice daily routines vocabulary", "Watch your tense consistency (past vs present)"]
            if avg_word_count < 6:
                mistakes.append(MistakeItem(incorrect="Short answers (e.g. 'Yes', 'Good')", correct="Use full sentences (e.g. 'Yes, I have two brothers.', 'My day was good.')"))
            else:
                mistakes.append(MistakeItem(incorrect="I study English yesterday.", correct="I studied English yesterday. (Use past tense for completed actions)"))
        elif level == "intermediate":
            strengths = ["Good flow of thoughts", "Use of compound sentences"]
            suggestions = ["Incorporate descriptive adjectives to expand vocabulary", "Watch out for subject-verb agreement", "Reduce pauses and filler words like 'like' or 'you know'"]
            mistakes.append(MistakeItem(incorrect="Every people likes technology.", correct="Everyone likes technology. (Subject-verb agreement: 'everyone' is singular)"))
            if filler_count > 3:
                mistakes.append(MistakeItem(incorrect="Using filler words frequently.", correct="Pause silently instead of saying 'um' or 'like'."))
        else: # professional
            strengths = ["Structured responses", "Professional tone and vocabulary choice"]
            suggestions = ["Use the STAR method (Situation, Task, Action, Result) for competency questions", "Vary sentence starters to sound more articulate", "Speak with slightly more vocal variation to project authority"]
            mistakes.append(MistakeItem(incorrect="I am responsible to manage projects.", correct="I am responsible for managing projects. (Preposition error: 'responsible for [verb]+ing')"))

        feedback_summary = (
            f"You did a commendable job practicing English conversation at the {level} level on the topic of {topic}. "
            f"You demonstrated an overall speaking level scoring {overallScore}/100. "
            f"Focus on the recommended suggestions to improve your fluency and structured expression further."
        )

        return {
            "overallScore": overallScore,
            "grammar": grammar,
            "vocabulary": vocabulary,
            "fluency": fluency,
            "confidence": confidence,
            "articulation": articulation,
            "strengths": strengths,
            "mistakes": [m.dict() for m in mistakes],
            "suggestions": suggestions,
            "feedback": feedback_summary
        }
