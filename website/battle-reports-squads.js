(() => {
  const selector = document.getElementById('scoreboard-view');
  if (!selector) return;
  const names = ['Alpha','Bravo','Charlie','Delta','Echo','Foxtrot','Golf','Hotel','India','Juliet','Kilo','Lima','Mike','November','Oscar','Papa','Quebec','Romeo','Sierra','Tango','Uniform','Victor','Whiskey','X-ray','Yankee','Zulu'];
  const teams = [...document.querySelectorAll('.scoreboards > .squad')].map(section => {
    const table = section.querySelector('.sortable-scoreboard');
    return {section, table, wrap:table.parentElement, rows:[...table.tBodies[0].rows], groups:[]};
  });
  const number = (row,index) => Number(row.cells[index].textContent.replace(/,/g,'')) || 0;
  const fmt = n => n.toLocaleString('en-US');
  function restore(team) {
    team.table.tBodies[0].append(...team.rows);
    team.groups.forEach(g=>g.remove());
    team.groups=[];
    team.wrap.hidden=false;
  }
  function group(team) {
    team.rows=[...team.table.tBodies[0].rows];
    const buckets=new Map();
    for(const row of team.rows) {
      const raw=row.dataset.squad;
      const id=Number(raw);
      const key=raw==='unknown'||!Number.isInteger(id)||id<0 ? -1 : id;
      if(!buckets.has(key)) buckets.set(key,[]);
      buckets.get(key).push(row);
    }
    const keys=[...buckets.keys()].sort((a,b)=>(a>0?a:Infinity)-(b>0?b:Infinity)||b-a);
    for(const key of keys) {
      const rows=buckets.get(key);
      const sums=[1,2,4,6].map(i=>rows.reduce((n,r)=>n+number(r,i),0));
      const [k,d,score,rev]=sums;
      const block=document.createElement('div'); block.className='squad-group';
      const heading=document.createElement('h3');
      heading.textContent=(key===0?'No squad':key<0?'Squad unknown':names[key-1]||'Squad '+key)+' · '+rows.length+' players';
      const totals=document.createElement('span'); totals.className='squad-totals';
      totals.textContent='Kills '+fmt(k)+' · Deaths '+fmt(d)+' · K/D '+(d?(k/d).toFixed(2):k?'∞':'0.00')+' · Score '+fmt(score)+' · Revives '+fmt(rev);
      heading.append(totals); block.append(heading);
      const wrap=document.createElement('div'); wrap.className='tablewrap';
      const table=document.createElement('table');
      const head=table.createTHead().insertRow();
      for(const label of ['Player','K','D','K/D','Score','Acc.','Rev.']) {const th=document.createElement('th');th.textContent=label;head.append(th);}
      table.createTBody().append(...rows); wrap.append(table); block.append(wrap);
      team.section.append(block); team.groups.push(block);
    }
    team.wrap.hidden=true;
  }
  document.getElementById('scoreboard-view-controls').hidden=false;
  selector.addEventListener('change',()=>teams.forEach(team=>selector.value==='squads'?group(team):restore(team)));
})();
