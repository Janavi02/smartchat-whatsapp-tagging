import React, { useState } from 'react';
import Composer from './Composer';
import styles from '../styles/chat.module.css';

export default function Chat(){
  const [messages, setMessages] = useState([
    { id: 'm1', text: 'Hi there! Try typing @ and pick a name.', from: 'bot' }
  ]);

  function send(text){
    setMessages(prev => [...prev, { id: 'm' + Date.now(), text, from:'user' }]);
    setTimeout(()=> setMessages(prev => [...prev, { id: 'm' + (Date.now()+1), text: `Bot: received "${text}"`, from:'bot'}]), 600);
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>SmartChat — Tagging Demo</div>
      <div className={styles.chatWindow}>
        {messages.map(m => (
          <div key={m.id} className={m.from === 'user' ? styles.msgUser : styles.msgBot}>
            <span dangerouslySetInnerHTML={{__html: m.text}} />
          </div>
        ))}
      </div>

      <Composer onSend={send} />
      <div style={{fontSize:12, color:'#666', padding:6}}>Suggestions powered by mock server.</div>
    </div>
  );
}
