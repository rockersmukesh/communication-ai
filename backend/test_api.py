import sys
import os

# Add the parent directory of backend/app to PYTHONPATH so we can import it
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_speakwise_flow():
    print("Testing SpeakWise AI Backend APIs...\n")
    
    # 1. Test Root
    print("1. Testing Root Endpoint...")
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    print(f"   Root response: {data}")
    assert data["status"] == "online"
    
    # 2. Test Start Session
    print("\n2. Testing Start Session...")
    payload = {"level": "intermediate", "topic": "Technology"}
    response = client.post("/api/start-session", json=payload)
    assert response.status_code == 200
    session_data = response.json()
    print(f"   Start Session response: {session_data}")
    session_id = session_data["sessionId"]
    assert session_id is not None
    assert "welcomeMessage" in session_data
    
    # 3. Test Chat
    print("\n3. Testing Chat Endpoint...")
    chat_payload = {
        "sessionId": session_id,
        "message": "I think artificial intelligence is going to change many things in my job, like coding and writing."
    }
    response = client.post("/api/chat", json=chat_payload)
    assert response.status_code == 200
    chat_data = response.json()
    print(f"   Chat response: {chat_data}")
    assert "reply" in chat_data
    
    # 4. Test Evaluate
    print("\n4. Testing Evaluate Endpoint...")
    eval_payload = {
        "sessionId": session_id,
        "transcript": []
    }
    response = client.post("/api/evaluate", json=eval_payload)
    assert response.status_code == 200
    eval_data = response.json()
    print(f"   Evaluation response: {eval_data}")
    assert "overallScore" in eval_data
    assert "grammar" in eval_data
    assert "vocabulary" in eval_data
    assert "fluency" in eval_data
    
    # 5. Test Get Report
    print("\n5. Testing Get Report...")
    response = client.get(f"/api/report/{session_id}")
    assert response.status_code == 200
    report_data = response.json()
    print(f"   Get Report response: {report_data}")
    assert report_data["overallScore"] == eval_data["overallScore"]
    
    # 6. Test End Session
    print("\n6. Testing End Session...")
    end_payload = {"sessionId": session_id}
    response = client.post("/api/end-session", json=end_payload)
    assert response.status_code == 200
    end_data = response.json()
    print(f"   End Session response: {end_data}")
    assert end_data["status"] == "success"
    
    print("\nAll API tests passed successfully!")

if __name__ == "__main__":
    try:
        test_speakwise_flow()
    except AssertionError as e:
        print(f"\nTest failed: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\nError running tests: {e}")
        sys.exit(1)
