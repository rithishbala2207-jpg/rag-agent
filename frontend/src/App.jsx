import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';

const API_URL = 'https://rag-agent-5lg6.onrender.com';

function App() {
  const [messages, setMessages] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [backendStatus, setBackendStatus] = useState({
    connected: false,
    dbReady: false
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Fetch documents list and database status on mount
  const fetchStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/status`);
      if (response.ok) {
        const data = await response.json();
        setDocuments(data.documents || []);
        setBackendStatus({
          connected: true,
          dbReady: data.exists
        });
      } else {
        throw new Error('API server returned error');
      }
    } catch (error) {
      console.error('Error fetching backend status:', error);
      setBackendStatus({
        connected: false,
        dbReady: false
      });
    }
  };

  useEffect(() => {
    fetchStatus();
    // Poll status every 10 seconds to detect server reconnection or updates
    const interval = setInterval(fetchStatus, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleSendMessage = async (text) => {
    const userMessage = {
      sender: 'user',
      text: text,
      timestamp: Date.now()
    };
    
    // Optimistically update the UI chat logs
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      // Map frontend messages into backend ChatMessage structure
      const chatHistory = updatedMessages.slice(0, -1).map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'assistant',
        content: msg.text
      }));

      const response = await fetch(`${API_URL}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: text,
          chat_history: chatHistory
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to query chatbot');
      }

      const data = await response.json();
      
      // Append bot response
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: data.answer,
          sources: data.sources,
          timestamp: Date.now()
        }
      ]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: `I encountered an issue connecting to the API or Ollama. Please check if your FastAPI backend is running and Ollama model (phi3:mini) is pulled. Details: ${error.message}`,
          sources: [],
          timestamp: Date.now()
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadSuccess = async (formData) => {
    setIsUploading(true);
    try {
      const response = await fetch(`${API_URL}/upload-pdf`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Failed to process PDF.');
      }

      const data = await response.json();
      
      // Trigger a status reload to fetch newly indexed documents
      await fetchStatus();
      
      // Insert a greeting/status alert message in chat indicating file is processed
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: `**System Notice**: I have successfully ingested and indexed **${data.filename}** (${data.pages_processed} pages, ${data.chunks_created} chunks). You can now ask questions about this document!`,
          sources: [],
          timestamp: Date.now()
        }
      ]);
    } catch (error) {
      console.error('Upload failed:', error);
      throw error; // Let the sidebar catch it and show error
    } finally {
      setIsUploading(false);
    }
  };

  const handleClearDatabase = async () => {
    if (!window.confirm("Are you sure you want to clear all uploaded files and reset the vector store? This cannot be undone.")) {
      return;
    }
    
    setIsClearing(true);
    try {
      const response = await fetch(`${API_URL}/clear`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to reset vector index.');
      }

      await fetchStatus();
      setMessages([]); // Clear chat logs
      alert("Vector store index reset successfully!");
    } catch (error) {
      console.error('Reset failed:', error);
      alert(`Failed to reset: ${error.message}`);
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="h-screen w-screen flex bg-gradient-blue text-white overflow-hidden flex-col md:flex-row relative">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar 
        documents={documents}
        onUploadSuccess={handleUploadSuccess}
        onClearDatabase={handleClearDatabase}
        isUploading={isUploading}
        isClearing={isClearing}
        backendStatus={backendStatus}
        isSidebarOpen={isSidebarOpen}
        onCloseSidebar={() => setIsSidebarOpen(false)}
      />
      
      <ChatWindow 
        messages={messages}
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
        onSuggestedQuestionClick={handleSendMessage}
        backendStatus={backendStatus}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
      />
    </div>
  );
}

export default App;
