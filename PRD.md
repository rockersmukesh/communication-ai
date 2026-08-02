You are an expert Full Stack AI Engineer and UI/UX Designer.

Build a production-quality prototype for an AI-powered web application called "SpeakWise AI" (AI Communication Coach).

## Objective

The application helps users improve their English communication skills through real-time AI voice conversations.

The AI acts like a communication coach. It talks with the user for approximately 60–90 seconds and, after the conversation, analyzes the user's communication and generates a detailed feedback report.

This is an MVP prototype, so focus on a clean architecture, beautiful UI, and working AI flow.

---------------------------------------------------

TECH STACK

Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Router
- Lucide React Icons

Backend
- FastAPI (Python)

Voice Services
- Azure AI Speech
    - Speech-to-Text
    - Text-to-Speech

AI
- Gemini API (Conversation + Evaluation)

Communication
- REST APIs

Future-ready architecture for WebSocket support.

---------------------------------------------------

APPLICATION FLOW

Landing Page

↓

Select Communication Level

↓

Voice Conversation

↓

Conversation Ends

↓

Generating Report

↓

Communication Report

---------------------------------------------------

PAGES

1. Landing Page

Modern hero section.

Features section.

How it works.

Testimonials section.

Call to Action button.

Dark / Light Mode.

Responsive Design.

---------------------------------------------------

2. Communication Level Page

Three cards.

Basic

Intermediate

Professional

Each card contains

- Description
- Difficulty
- Expected speaking duration
- Start Practice button

---------------------------------------------------

3. Voice Conversation Page

Modern AI assistant interface.

Components

AI Avatar

User Avatar

Conversation Timer

Microphone Button

Mute Button

End Conversation Button

Live Transcript Panel

Conversation Status

Animated Voice Wave

Display

AI Speaking...

Listening...

Thinking...

Connection Status

---------------------------------------------------

Conversation Logic

Basic

Friendly English teacher.

Topics

- Self Introduction
- Family
- Hobbies
- Daily Routine

Intermediate

Conversation partner.

Topics

- College
- Technology
- Movies
- Sports

Professional

HR Interview.

Topics

- Tell me about yourself
- Strengths
- Weaknesses
- Projects
- Leadership

---------------------------------------------------

4. Report Page

Beautiful Dashboard UI.

Overall Score

Circular Progress

Individual Cards

Grammar

Vocabulary

Fluency

Confidence

Articulation

Strengths

Mistakes

Suggestions

Motivational Feedback

Conversation Transcript

Download Report Button

Practice Again Button

---------------------------------------------------

BACKEND APIs

POST

/api/start-session

POST

/api/end-session

POST

/api/evaluate

GET

/api/report/{sessionId}

---------------------------------------------------

AI FLOW

User Voice

↓

Azure Speech-to-Text

↓

Transcript

↓

Gemini

↓

AI Response

↓

Azure Text-to-Speech

↓

User hears AI

Conversation continues

After timer ends

↓

Complete transcript

↓

Gemini Evaluation Prompt

↓

Structured JSON

↓

Frontend Dashboard

---------------------------------------------------

Evaluation JSON

{
  "overallScore": 85,
  "grammar": 82,
  "vocabulary": 90,
  "fluency": 80,
  "confidence": 86,
  "articulation": 78,
  "strengths": [
    "Good vocabulary",
    "Clear communication"
  ],
  "mistakes": [
    {
      "incorrect": "I am study",
      "correct": "I am studying"
    }
  ],
  "suggestions": [
    "Reduce filler words",
    "Use more descriptive vocabulary",
    "Speak slightly slower"
  ],
  "feedback": "Excellent effort. Continue practicing daily to improve fluency and confidence."
}

---------------------------------------------------

DESIGN

Premium SaaS product.

Rounded cards.

Soft shadows.

Professional typography.

Smooth animations.

Fully responsive.

---------------------------------------------------

DO NOT IMPLEMENT

Authentication

Database

Payment

Admin Panel

Notifications

Progress Tracking

Only create the MVP prototype with clean architecture and placeholder APIs.

Generate production-quality code with reusable React components and modular FastAPI structure.