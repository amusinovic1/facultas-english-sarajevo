'use strict';

const exams = [
  {id:'a2', level:'A2', title:'A2 Key', former:'KET', group:'foundation', description:'Osnovna komunikacija u svakodnevnim situacijama.'},
  {id:'b1', level:'B1', title:'B1 Preliminary', former:'PET', group:'foundation', description:'Engleski za svakodnevne razgovore, čitanje i pisanje.'},
  {id:'b2', level:'B2', title:'B2 First', former:'FCE', group:'advanced', description:'Samostalno korištenje engleskog za rad ili studij.'},
  {id:'c1', level:'C1', title:'C1 Advanced', former:'CAE', group:'advanced', description:'Napredni engleski za akademske i poslovne situacije.'},
  {id:'c2', level:'C2', title:'C2 Proficiency', former:'CPE', group:'advanced', description:'Najviši nivo Cambridge English kvalifikacija.'},
];
const topics = {date:'Naredni rok i cijena',prep:'Pripremni kurs',advice:'Preporuka nivoa'};
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const form = $('#inquiry-form');
const draft = $('#draft');

function menu(open) {
  $('#nav').classList.toggle('open',open);
  $('#menu').setAttribute('aria-expanded',String(open));
  $('#menu').setAttribute('aria-label',open?'Zatvori meni':'Otvori meni');
}

$('#menu').addEventListener('click',()=>menu(!$('#nav').classList.contains('open')));
$('#nav').addEventListener('click',event=>{ if(event.target.closest('a')) menu(false); });
document.addEventListener('keydown',event=>{ if(event.key==='Escape') menu(false); });

for (const exam of exams) {
  const option = document.createElement('option');
  option.value = exam.id;
  option.textContent = `${exam.title} (${exam.former})`;
  $('#exam').append(option);
  const row = document.createElement('article');
  row.className = 'exam';
  row.dataset.group = exam.group;
  row.innerHTML = `<strong class="level">${exam.level}</strong><div><h3>${exam.title}</h3><small>Ranije ${exam.former}</small></div><p>${exam.description}</p><button type="button" class="button outline" data-select="${exam.id}" aria-label="Pitaj za ${exam.title}">Pitaj za ispit</button>`;
  $('#exam-list').append(row);
}

$$('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
  $$('[data-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  $$('.exam').forEach(row=>{row.hidden=button.dataset.filter!=='all' && button.dataset.filter!==row.dataset.group;});
}));

function showForm() {
  form.hidden = false;
  draft.hidden = true;
  $('#status').textContent = '';
}

function selectInquiry(exam, topic) {
  showForm();
  if(exam) $('#exam').value=exam;
  $('#topic').value=topic;
  $('#upit').scrollIntoView();
  $(exam?'#topic':'#exam').focus({preventScroll:true});
}

$$('[data-select]').forEach(button=>button.addEventListener('click',()=>selectInquiry(button.dataset.select,'date')));
$('#course-action').addEventListener('click',()=>selectInquiry(null,'prep'));

form.addEventListener('submit',event=>{
  event.preventDefault();
  const data=new FormData(form);
  const exam=exams.find(item=>item.id===data.get('exam'));
  const examName=exam ? `${exam.title} (${exam.former})` : 'Molim preporuku odgovarajućeg nivoa.';
  const topic=topics[data.get('topic')];
  const timing=String(data.get('timing')??'').trim();
  const note=String(data.get('note')??'').trim();
  const details=[`Ispit: ${examName}`,`Zanima me: ${topic}`, timing&&`Željeni period: ${timing}`, note&&`Pitanje: ${note}`].filter(Boolean);
  const message=`Poštovani,\n\n${details.join('\n')}\n\nHvala!`;
  $('#message').textContent=message;
  $('#email-draft').href=`mailto:info@facultasenglish.org?subject=${encodeURIComponent('Upit za Facultas – '+(exam?.title??'engleski jezik'))}&body=${encodeURIComponent(message.replace(/\n/g,'\r\n'))}`;
  form.hidden=true;
  draft.hidden=false;
  $('#draft-title').focus();
});

$('#edit').addEventListener('click',()=>{showForm();$('#exam').focus();});
$('#copy').addEventListener('click',async()=>{
  try {
    await navigator.clipboard.writeText($('#message').textContent);
    $('#status').textContent='Upit je kopiran.';
  } catch {
    const range=document.createRange();
    range.selectNodeContents($('#message'));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    $('#status').textContent='Tekst je označen za ručno kopiranje.';
  }
});
