import os
import logging
from dotenv import load_dotenv

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("speakwise")

# Load environment variables from .env file if it exists
load_dotenv()

class Settings:
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    AZURE_SPEECH_KEY: str = os.getenv("AZURE_SPEECH_KEY", "")
    AZURE_SPEECH_REGION: str = os.getenv("AZURE_SPEECH_REGION", "eastus")

    @property
    def is_gemini_configured(self) -> bool:
        return bool(self.GEMINI_API_KEY)

    @property
    def is_azure_speech_configured(self) -> bool:
        return bool(self.AZURE_SPEECH_KEY and self.AZURE_SPEECH_REGION)

settings = Settings()

if not settings.is_gemini_configured:
    logger.warning("GEMINI_API_KEY is not configured. SpeakWise AI will run in Simulation Mode for chat and evaluation.")

if not settings.is_azure_speech_configured:
    logger.warning("AZURE_SPEECH_KEY or AZURE_SPEECH_REGION is not configured. The frontend will fallback to local Web Speech API.")
