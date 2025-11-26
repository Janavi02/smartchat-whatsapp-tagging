import React, { useEffect, useRef, useState } from 'react';
import SuggestionsList from './SuggestionsList';
import { useDispatch, useSelector } from 'react-redux';
import { setSuggestions, addSuggestion } from '../store/suggestionsSlice';
import styles from '../styles/composer.module.css';
import useSWR from 'swr';

const API_BASE = process.env.NEXT_PUBLIC_API || 'http://localhost:4000';
const fetcher = url => fetch(url).then(r=>r.json());

function getCaretCharacterOffsetWithin(element) {
  var caretOffset = 0;
  var sel = window.getSelection();
  if (sel.rangeCount > 0) {
    var range = sel.getRangeAt(0);
    var preCaretRange = range.cloneRange();
    preCaretRange.selectNodeContents(element);
    preCaretRange.setEnd(range.endContainer, range.endOffset);
    caretOffset = preCaretRange.toString().length;
  }
  return caretOffset;
}

export default function Composer({ onSend }) {
  const [valueHtml, setValueHtml] = useState('');
  const editorRef = useRef(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filtered, setFiltered] = useState([]);
  const [tokenInfo, setTokenInfo] = useState(null);
  const dispatch = useDispatch();
  const suggestions = useSelector(state => state.suggestions.items);

  const { data } = useSWR(`${API_BASE}/api/suggestions`, fetcher, { refreshInterval: 0, revalidateOnFocus: false });
  useEffect(()=> { if(data) dispatch(setSuggestions(data)); }, [data]);

  useEffect(()=> {
    try {
      const ws = new WebSocket(`${API_BASE.replace(/^http/, 'ws')}`);
      ws.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'suggestion_added') dispatch(addSuggestion(msg.payload));
        } catch(err) {}
      };
      return ()=> ws.close();
    } catch(err){}
  }, [dispatch]);

  useEffect(()=> {
    if (tokenInfo) filterSuggestions(tokenInfo.query);
  }, [suggestions]);

  function filterSuggestions(query){
    const q = (query||'').toLowerCase();
    const f = suggestions.filter(s => s.label.toLowerCase().includes(q));
    setFiltered(f);
    setShowSuggestions(f.length > 0);
  }

  function onInput(e){
    setValueHtml(e.currentTarget.innerHTML);
    const caret = getCaretCharacterOffsetWithin(editorRef.current);
    const text = editorRef.current.innerText;
    const left = text.substring(0, caret);
    const match = left.match(/([@#][^\s@#]*)$/);
    if (match) {
      const token = match[1];
      filterSuggestions(token.substring(1));
      setTokenInfo({
        trigger: token[0],
        query: token.substring(1),
        startOffset: left.length - token.length,
        endOffset: left.length
      });
    } else {
      setShowSuggestions(false);
      setTokenInfo(null);
    }
  }

  function insertTag(item){
    const editor = editorRef.current;
    editor.focus();
    const caret = getCaretCharacterOffsetWithin(editor);
    const text = editor.innerText;
    const left = text.substring(0, caret);
    const right = text.substring(caret);

    if (!tokenInfo) return;
    const before = left.substring(0, tokenInfo.startOffset);
    const after = right;

    const safe = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br/>');

    const tagHtml = `<span class="tag" contenteditable="false" data-label="${item.label}">@${item.label}</span>&nbsp;`;

    const newHtml = safe(before) + tagHtml + safe(after);
    editor.innerHTML = newHtml;

    setTimeout(()=>{
      const spans = editor.querySelectorAll('span.tag');
      if (spans.length){
        const last = spans[spans.length-1];
        const range = document.createRange();
        const sel = window.getSelection();
        range.setStartAfter(last);
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }, 10);

    setShowSuggestions(false);
    setTokenInfo(null);
    setFiltered([]);
  }

  function handleKeyDown(e){
    if (e.key === 'Backspace'){
      const sel = window.getSelection();
      if (!sel || sel.rangeCount===0) return;
      const range = sel.getRangeAt(0);
      const node = range.startContainer;
      if (node.nodeType === 3){
        const prev = node.previousSibling;
        if (prev && prev.nodeType===1 && prev.classList && prev.classList.contains('tag')) {
          prev.remove();
          e.preventDefault();
          return;
        }
      } else if (node.nodeType === 1) {
        const idx = range.startOffset;
        if (idx > 0){
          const child = node.childNodes[idx-1];
          if (child && child.nodeType===1 && child.classList && child.classList.contains('tag')) {
            child.remove();
            e.preventDefault();
            return;
          }
        }
      }
    }
  }

  function handleSend(){
    const editor = editorRef.current;
    onSend(editor.innerHTML);
    editor.innerHTML = '';
    setValueHtml('');
  }

  return (
    <div className={styles.composerWrap}>
      <div
        className={styles.editor}
        contentEditable
        ref={editorRef}
        onInput={onInput}
        onKeyDown={handleKeyDown}
        suppressContentEditableWarning
        placeholder="Type a message..."
      />
      <button className={styles.sendBtn} onClick={handleSend}>Send</button>

      { showSuggestions &&
        <SuggestionsList items={filtered} onPick={insertTag} />
      }
    </div>
  );
}
