(function(){
  var btn=document.querySelector('.menu-btn'),mob=document.getElementById('nav-mobile');
  if(btn&&mob){btn.addEventListener('click',function(){var o=mob.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false');});}

  document.querySelectorAll('form.quote-form').forEach(function(form){
    form.addEventListener('submit',function(e){
      if(!window.fetch||!window.FormData){return;}
      e.preventDefault();
      var thanks=form.getAttribute('data-thanks')||'./thanks/';
      var status=form.querySelector('.form-status');
      var submit=form.querySelector('[type=submit]');
      var honey=form.querySelector('[name=_honey]');
      if(honey&&honey.value){window.location.href=thanks;return;}
      var required=form.querySelectorAll('[required]');
      for(var i=0;i<required.length;i++){
        if(!required[i].value.trim()){
          if(status){status.className='form-status';status.textContent='Please fill in the required fields.';}
          required[i].focus();
          return;
        }
      }
      var data={};
      new FormData(form).forEach(function(v,k){data[k]=v;});
      if(submit){submit.disabled=true;submit.dataset.label=submit.textContent;submit.textContent='Sending\u2026';}
      if(status){status.className='form-status';status.textContent='';}
      fetch(form.dataset.ajax,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
        .then(function(r){return r.json().catch(function(){return {};}).then(function(j){return {ok:r.ok,j:j};});})
        .then(function(res){
          var s=res.j&&res.j.success;
          if(res.ok&&(s===true||s==='true')){window.location.href=thanks;return;}
          var msg=(res.j&&res.j.message)||'';
          if(/activat/i.test(msg)){
            if(status){status.textContent='Thanks — your request was received and is pending a one-time form confirmation.';}
            if(submit){submit.disabled=false;submit.textContent=submit.dataset.label||'Request Free Quote';}
          } else { throw new Error(msg||'submit failed'); }
        })
        .catch(function(){ form.submit(); });
    });
  });

  var est=document.getElementById('estimator');
  if(est){
    var TYPES={
      flatbed:{name:'Flatbed',base:450,perMile:3.2},
      step:{name:'Step-deck',base:550,perMile:3.6},
      lowboy:{name:'Lowboy / RGN',base:750,perMile:4.4},
      oversize:{name:'Oversize / multi-axle',base:1200,perMile:6.2}
    };
    var el=function(id){return document.getElementById(id);};
    var money=function(n){return '$'+(Math.round(n/50)*50).toLocaleString('en-US');};
    function calc(){
      var w=parseFloat(el('est-weight').value)||0;
      var miles=parseFloat(el('est-miles').value)||0;
      var typeKey=el('est-type').value;
      var width=el('est-width').value;
      var permit=el('est-permit').checked;
      var escort=el('est-escort').checked;
      el('est-weight-out').textContent=w.toLocaleString('en-US')+' lbs';
      el('est-miles-out').textContent=miles+' mi';
      var auto=typeKey==='auto';
      if(auto){
        if(width==='super'||w>100000) typeKey='oversize';
        else if(w>45000||width==='wide') typeKey='lowboy';
        else if(w>25000) typeKey='step';
        else typeKey='flatbed';
      }
      var t=TYPES[typeKey]||TYPES.lowboy;
      var low=t.base + t.perMile*miles;
      var high=low*1.45 + 250;
      if(w>80000){low*=1.15;high*=1.25;}
      if(width==='wide'){low+=150;high+=600;}
      if(width==='super'){low+=400;high+=1400;}
      if(permit){low+=75;high+=450;}
      if(escort){low+=200;high+=900;}
      el('est-trailer').textContent=t.name+(auto?' (suggested)':'');
      el('est-notes').textContent=(permit||width!=='legal'?'Typically may need permits':'Typically a standard equipment move')+(escort?' · escort allowance included':'');
      el('est-range').textContent=money(low)+' – '+money(high);
    }
    est.addEventListener('input',calc);est.addEventListener('change',calc);calc();
    var useBtn=el('est-use');
    if(useBtn){useBtn.addEventListener('click',function(){
      var summary='Estimator inputs: '+el('est-weight-out').textContent+' equipment, '+el('est-miles-out').textContent+'. Planning estimate: '+el('est-trailer').textContent+', '+el('est-range').textContent+'.';
      try{sessionStorage.setItem('haul_estimate',summary);}catch(e){}
    });}
  }
  var details=document.getElementById('details');
  if(details&&!details.value){try{var saved=sessionStorage.getItem('haul_estimate');if(saved){details.value=saved+'\n\n';sessionStorage.removeItem('haul_estimate');}}catch(e){}}
})();

(function(){
  var header=document.querySelector('.site-header');
  function onScroll(){if(header){header.classList.toggle('scrolled',window.scrollY>8);}}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var mob=document.getElementById('nav-mobile'),btn=document.querySelector('.menu-btn');
  if(mob&&btn){
    mob.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){mob.classList.remove('open');btn.setAttribute('aria-expanded','false');});});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&mob.classList.contains('open')){mob.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.focus();}});
  }
  document.querySelectorAll('.pills[data-target]').forEach(function(group){
    var sel=document.getElementById(group.getAttribute('data-target'));
    var pills=group.querySelectorAll('.pill');
    function sync(v){pills.forEach(function(p){var on=p.getAttribute('data-value')===v;p.classList.toggle('is-selected',on);p.setAttribute('aria-pressed',on?'true':'false');});}
    pills.forEach(function(p){p.addEventListener('click',function(){
      var v=p.getAttribute('data-value');
      if(sel&&sel.tagName==='INPUT'){sel.value=v;}
      else if(sel){for(var i=0;i<sel.options.length;i++){if(sel.options[i].text===v||sel.options[i].value===v){sel.selectedIndex=i;break;}}sel.dispatchEvent(new Event('change',{bubbles:true}));}
      sync(v);
    });});
    if(sel&&sel.tagName==='SELECT'){
      sel.addEventListener('change',function(){sync(sel.options[sel.selectedIndex].text);});
      if(sel.selectedIndex>=0){sync(sel.options[sel.selectedIndex].text);}
    }
  });
  function fill(r){var min=+r.min||0,max=+r.max||100,pct=((+r.value-min)/(max-min))*100;r.style.setProperty('--pct',pct+'%');}
  document.querySelectorAll('input[type=range]').forEach(function(r){fill(r);r.addEventListener('input',function(){fill(r);});});
  var form=document.getElementById('quote');
  if(form&&form.tagName==='FORM'){
    var first=form.querySelector('input:not([type=hidden]):not([name=_honey])');
    document.querySelectorAll('a[href="#quote"]').forEach(function(a){a.addEventListener('click',function(e){
      e.preventDefault();
      form.scrollIntoView({behavior:'smooth',block:'center'});
      if(history.replaceState)history.replaceState(null,'','#quote');
      setTimeout(function(){if(first)first.focus({preventScroll:true});},500);
    });});
  }
})();
