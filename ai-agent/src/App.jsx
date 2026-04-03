import './App.css'
import { useEffect, useState } from 'react';
import { useRef } from 'react';
//we will code as single page simple agent application
function App() {


  const [input, setInput] = useState('');
  const [message, setMessage] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState(null);

  const endOfMassageRef = useRef(null);
  useEffect(() => {
    endOfMassageRef.current?.scrollIntoView({ behavior: 'smooth' });

  },[message, loading]);

  //upload document to agent and get response
  const uploadDocument = async (file) => {
    if(!selectedFile) return;
    setUploading(true);
    setUploadStatus(null);
    try{
      const fromData = new FormData();
      fromData.append('file', file);
      const response = await fetch('http://localhost:3000/api/ingest', {
        method: 'POST',
        body: fromData
      })

      const data = await response.json().catch(() => ({}));
      if(!response.ok) {
        throw new Error(data.error || `Upload failed with status ${response.status}`);
      }
      setUploadStatus('File uploaded successfully');
      setSelectedFile(null);
    }catch(err){
      setUploadStatus(err?.message ?? "Upload failed" );
    }finally{
      setUploading(false);
    }
  }
  //send message to agent and get response
  const sendMessage = async () => {
    const trimed = input.trim();
    if(!trimed || loading) return;
    setLoading(true);
    setInput('');
    setMessage(prev => [...prev, { type: 'user', text: trimed }]);
    try{
      const response = await fetch('http://localhost:3000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: trimed })
      })
      const data = await response.json().catch(() => ({}));
      if(!response.ok) {
        throw new Error(data?.error || "Chat Request failed");
      }
      setMessage(prev => [...prev, { type: 'agent', text: data.answer }]);
    } catch (err) {
      setMessage(prev => [...prev, { type: 'agent', text: err?.message ?? "Chat Request failed" }]);
    } finally {
      setLoading(false);
    }
  }

  const onComposerKeyDown = (e) => {

    if(e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const clearConversation = () => setMessage([])

  return (
    <div className="app">
      <header className="chat-header">
        <div className="chat-title">ChatGPT-like Agent</div>
        <div className="chat-actions">
          <button onClick={clearConversation} className="btn-clear">New chat</button>
        </div>
      </header>
      <div className="chat-container">
        {message.map((msg, idx) => (
          <div key={idx} className={`message ${msg.type}`}>
            {msg.text}
          </div>
        ))}
        <div ref={endOfMassageRef} />
      </div>

      <div className="input-container">
        <textarea
          placeholder="Type your message here..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onComposerKeyDown}
          disabled={loading}
        />
        <button onClick={sendMessage} disabled={loading || !input.trim()}>Send</button>
      </div>
      
      <div className="upload-container">
        <input 
          type="file" 
          onChange={(e) => setSelectedFile(e.target.files[0])} 
          disabled={uploading}
        />
        <button 
          onClick={() => uploadDocument(selectedFile)} 
          disabled={uploading || !selectedFile}
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
        {uploadStatus && <div className="upload-status">{uploadStatus}</div>}
      </div>
    </div>

  )
}

export default App
