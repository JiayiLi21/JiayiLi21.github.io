(() => {
  const filter=document.querySelector('[data-pr-filter]');
  if(filter)filter.addEventListener('change',()=>{
    document.querySelectorAll('#pr-view-mpra tr[data-qualifies="false"]').forEach(row=>row.hidden=filter.checked);
  });
})();
