(() => {
  const catalogue = {
    'Gourmet wors rolls': { options: [{name:'Gourmet wors roll', price:60}] },
    'Dumplings': { options: [{name:'Chicken dumplings: 6 regular-sized', price:75},{name:'Chicken dumplings: 12 medium-sized', price:100}] },
    'Gourmet milkshakes': { milkshake:true, options: [
      {name:'Gourmet milkshake: The Cinema Crunch',price:55},
      {name:'Gourmet milkshake: Midnight Crunch',price:55},
      {name:'Gourmet milkshake: The Crispy Break',price:55}
    ] },
    'Fried sweet corn': { options:[{name:'Fried sweet corn',price:35}] }
  };
  const viewer=document.getElementById('viewer'), cartDialog=document.getElementById('cart-dialog');
  const variant=document.getElementById('order-variant'), variantWrap=document.getElementById('order-variant-wrap');
  const variantLabel=document.getElementById('order-variant-label'), price=document.getElementById('order-price');
  const note=document.getElementById('order-availability'), qty=document.getElementById('order-qty');
  const itemStatus=document.getElementById('order-status'), items=document.getElementById('cart-items');
  const count=document.getElementById('cart-count'), total=document.getElementById('cart-total');
  const send=document.getElementById('cart-whatsapp'), time=document.getElementById('cart-time');
  const cart=[]; let current=null;
  const rand=value=>'R'+value.toFixed(2);
  function selectedOption(){return current && variant.value!=='' ? current.options[Number(variant.value)] : null}
  function showPrice(){let choice=selectedOption();price.textContent=choice ? rand(choice.price) : 'Choose an option';const caption=document.getElementById('shake-photo-note');if(current && current.milkshake){document.getElementById('view-image').src='milkshake-trio.jpg';document.getElementById('view-image').alt='Illustration of The Cinema Crunch, Midnight Crunch and The Crispy Break';caption.hidden=true;caption.textContent='';}else{caption.hidden=true;}}
  function prepare(title){
    current=catalogue[title]; qty.value='1';itemStatus.textContent=''; variant.replaceChildren();
    const needsChoice=current.options.length>1;variantWrap.hidden=!needsChoice;note.hidden=!current.milkshake;
    if(needsChoice){const p=document.createElement('option');p.value='';p.textContent=current.milkshake?'Choose a flavour':'Choose a portion';variant.append(p)}
    current.options.forEach((o,i)=>{let e=document.createElement('option');e.value=String(i);e.textContent=o.name+(current.milkshake?' (check availability)':'')+' · '+rand(o.price);variant.append(e)});
    if(!needsChoice)variant.value='0';variantLabel.textContent=current.milkshake?'Milkshake flavour':'Dumpling portion';showPrice();
  }
  variant.addEventListener('change',showPrice);
  document.querySelectorAll('.dish').forEach(btn=>btn.addEventListener('click',()=>prepare(btn.dataset.title)));
  function message(){
    const lines=['Hello The Gourmet Stop,','','I would like to place the following order for collection:','','*Order details*'];
    cart.forEach((x,i)=>{if(i)lines.push('');lines.push('• '+x.name,'  '+x.quantity+' × '+rand(x.price)+' = '+rand(x.price*x.quantity));});
    lines.push('','*Order total:* '+rand(cart.reduce((sum,x)=>sum+x.price*x.quantity,0)),'*Payment:* Upon collection');
    if(time.value.trim())lines.push('*Preferred collection time:* '+time.value.trim());
    if(cart.some(x=>x.milkshake))lines.push('','Please confirm the availability of the selected milkshake flavour.');
    lines.push('','Please confirm my order and collection arrangements. Thank you.');
    return lines.join('\n');
  }
  function updateLink(){send.href='https://wa.me/27682979061?text='+encodeURIComponent(message());}
  function makeButton(text,label,action,disabled){const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',label);b.disabled=!!disabled;b.addEventListener('click',action);return b;}
  function render(){
    items.replaceChildren();let n=cart.reduce((sum,x)=>sum+x.quantity,0);count.textContent=String(n);document.getElementById('cart-open').setAttribute('aria-label','Open cart, '+n+' items');
    if(!cart.length){const p=document.createElement('p');p.className='cart-empty';p.textContent='Your cart is empty. Choose an item from the menu to get started.';items.append(p)}
    cart.forEach((x,i)=>{
      const row=document.createElement('div');row.className='cart-row';
      const details=document.createElement('div');details.className='cart-item-details';const name=document.createElement('strong');name.textContent=x.name;const sub=document.createElement('span');sub.textContent=rand(x.price)+' each'+(x.milkshake?' · flavour subject to availability':'');details.append(name,sub);
      const actions=document.createElement('div');actions.className='cart-item-actions';
      actions.append(makeButton('−','Decrease '+x.name,()=>{if(x.quantity>1)x.quantity--;else cart.splice(i,1);render()},false));
      const number=document.createElement('span');number.textContent=String(x.quantity);number.setAttribute('aria-label','Quantity '+x.quantity);actions.append(number);
      actions.append(makeButton('+','Increase '+x.name,()=>{x.quantity++;render()},x.quantity>=99));
      const line=document.createElement('strong');line.className='cart-line-total';line.textContent=rand(x.price*x.quantity);actions.append(line);
      actions.append(makeButton('Remove','Remove '+x.name,()=>{cart.splice(i,1);render()},false));row.append(details,actions);items.append(row);
    });
    total.textContent=rand(cart.reduce((s,x)=>s+x.price*x.quantity,0));send.hidden=!cart.length;document.getElementById('cart-checkout-details').hidden=!cart.length;updateLink();
  }
  document.getElementById('order-add').addEventListener('click',()=>{
    let choice=selectedOption();if(!choice){itemStatus.textContent=current.milkshake?'Please choose a flavour.':'Please choose a portion.';variant.focus();return}
    if(!qty.reportValidity())return;const amount=Number(qty.value);if(!Number.isInteger(amount)||amount<1||amount>99){itemStatus.textContent='Choose a quantity from 1 to 99.';return}
    const existing=cart.find(x=>x.name===choice.name);if(existing && existing.quantity+amount>99){itemStatus.textContent='The maximum quantity per selection is 99.';return}
    if(existing)existing.quantity+=amount;else cart.push({name:choice.name,price:choice.price,quantity:amount,milkshake:!!current.milkshake});
    render();itemStatus.textContent='Added to your cart.';
  });
  function openCart(){if(viewer.open)viewer.close();render();cartDialog.showModal();}
  document.getElementById('cart-open').addEventListener('click',openCart);
  document.getElementById('order-view-cart').addEventListener('click',openCart);
  document.getElementById('cart-close').addEventListener('click',()=>cartDialog.close());
  cartDialog.addEventListener('click',e=>{if(e.target===cartDialog)cartDialog.close()});
  time.addEventListener('input',updateLink);render();
})();
