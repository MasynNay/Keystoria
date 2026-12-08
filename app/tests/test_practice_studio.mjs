import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeDeck,validateStudioDecks,upsertDeck,readStudio,writeStudio,importStudio,exportStudio,STUDIO_KEY} from '../web/ui/practice-studio.js';
const deck={title:'Network basics',passage:'verify local network status',seconds:60};
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};
test('normalize explicit local decks, bound ASCII and duration',()=>{
 assert.deepEqual(normalizeDeck({...deck,title:'  Network   basics ',passage:'verify\nlocal\t network status'}),deck);
 for(const bad of [null,{}, {...deck,title:''},{...deck,title:'x'.repeat(61)},{...deck,passage:'too short'},{...deck,passage:'x'.repeat(1201)},{...deck,passage:'unicode 🦊 plus ordinary text'},{...deck,passage:'ordinary text plus \u0000 control'},{...deck,seconds:15},{...deck,seconds:'60'}])assert.equal(normalizeDeck(bad),null);
 assert.deepEqual(normalizeDeck({...deck,token:'secret'}),deck);
});
test('bounded unique names and explicit edit without mutation',()=>{
 const original=[deck];
 assert.equal(upsertDeck(original,{...deck,title:'network BASICS'}),null);
 assert.equal(upsertDeck(original,deck,5),null);
 const edited=upsertDeck(original,{...deck,title:'Edited'},0);
 assert.equal(edited[0].title,'Edited');assert.equal(original[0].title,deck.title);
 const full=Array.from({length:8},(_,i)=>({...deck,title:'Deck '+i}));
 assert.equal(upsertDeck(full,deck),null);assert.equal(validateStudioDecks([...full,deck]),null);
});
test('roundtrip and reject hostile or malformed imports atomically',()=>{
 const st=store();assert.deepEqual(readStudio(st),[]);assert.equal(writeStudio([deck],st),true);
 assert.deepEqual(importStudio(exportStudio([deck])),[deck]);
 for(const raw of ['{}','[]','bad','x'.repeat(20001),JSON.stringify({format:'keystoria.practiceStudio',version:2,decks:[deck]}),JSON.stringify({format:'keystoria.practiceStudio',version:1,decks:[deck,deck]})])assert.equal(importStudio(raw),null);
 assert.equal(writeStudio([deck,deck],st),false);assert.deepEqual(readStudio(st),[deck]);
 st.setItem(STUDIO_KEY,'bad');assert.deepEqual(readStudio(st),[]);
 assert.equal(writeStudio([deck],{setItem(){throw Error('blocked')}}),false);
});
