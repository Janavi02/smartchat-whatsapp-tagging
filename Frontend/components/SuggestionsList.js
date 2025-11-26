import React from 'react';
import styles from '../styles/suggestions.module.css';

export default function SuggestionsList({ items, onPick }){
  return (
    <div className={styles.suggWrap}>
      {items.map(it => (
        <div key={it.id} className={styles.suggItem} onClick={()=>onPick(it)}>
          {it.label}
        </div>
      ))}
      {items.length===0 && <div className={styles.suggItem}>No matches</div>}
    </div>
  );
}