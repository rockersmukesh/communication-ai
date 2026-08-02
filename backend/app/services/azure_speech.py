import logging
import urllib.request
import urllib.error
from app.config import settings

logger = logging.getLogger("speakwise.azure_speech")

class AzureSpeechService:
    @staticmethod
    def get_token() -> tuple[str | None, str | None]:
        """
        Obtains an authorization token from Azure Speech STS.
        Returns a tuple of (token, region). Returns (None, None) if not configured or failed.
        """
        if not settings.is_azure_speech_configured:
            return None, None

        url = f"https://{settings.AZURE_SPEECH_REGION}.api.cognitive.microsoft.com/sts/v1.0/issueToken"
        headers = {
            "Ocp-Apim-Subscription-Key": settings.AZURE_SPEECH_KEY,
            "Content-type": "application/x-www-form-encoded",
            "Content-Length": "0"
        }

        try:
            req = urllib.request.Request(url, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=5) as response:
                token = response.read().decode("utf-8")
                return token, settings.AZURE_SPEECH_REGION
        except urllib.error.URLError as e:
            logger.error(f"Failed to fetch Azure Speech token: {e}")
            return None, None
        except Exception as e:
            logger.error(f"Unexpected error fetching Azure Speech token: {e}")
            return None, None
