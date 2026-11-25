const $ = selector => document.querySelector(selector);
const text = (label, selector, attr = '') => ({label, selector, attr});
const file = (label, selector, attr, accept) => ({label, selector, attr, accept});
const gallery = [text('Caption','strong'), text('Image description','img','alt'), file('Image','img','src','image/*')];
const groups = [
  ['Projects','.cards article',true,[text('Title','h3'),text('Description','p'),text('Category','.meta','firstText'),text('Document details','.meta span'),file('Preview image','img','src','image/*'),text('Image description','img','alt'),file('Drawing set','.line','href','.pdf')]],
  ['AutoCAD','#group-autocad .gallery a',true,gallery],
  ['ETABS','#group-etabs .gallery > a',true,gallery],
  ['IDEA StatiCa','#group-idea-statica .gallery a',true,gallery],
  ['ProtaStructure','#group-protastructure .gallery a',true,gallery],
  ['Revit','#group-revit .gallery a',true,gallery],
  ['SAP2000','#group-sap2000 .gallery a',true,gallery],
  ['STAAD.Pro','#group-staad .gallery a',true,gallery],
  ['Tekla Structures','#group-tekla-structures .gallery a',true,gallery],
  ['Reinforcement drawing sheets','#group-reinforcement-drawing-sheets .gallery a',true,gallery],
  ['Profile paragraphs','.profile p',true,[text('Paragraph','')]],
  ['Introduction','.intro',false,[text('Company name, first part','h1','firstText'),text('Company name, second part','h1 em'),text('Introduction','p'),text('Section label','.eyebrow')]],
  ['Company logo','.hero figure',false,[file('Logo file','img','src','image/*'),text('Image description','img','alt')]],
  ['Contact links','#contact .social-links a',false,[text('Link label','','aria-label'),text('Destination (mailto:, tel: or https://)','','href')]],
  ['Workbook','.workbook',false,[text('Title','h3'),file('Spreadsheet','a','href','.xlsx')]]
];
let directory, indexFile, doc, savedSource, nodes, config;
function option(label, value) { return new Option(label, value); }
function target(node, field) { return field.selector ? node.querySelector(field.selector) : node; }
function read(node, field) {
  const el = target(node, field);
  if (field.attr === 'firstText') return el.firstChild.textContent.trim();
  return field.attr ? el.getAttribute(field.attr) : el.textContent;
}
function selectGroup(selected = 0) {
  config = groups[Number($('#group').value)];
  nodes = [...doc.querySelectorAll(config[1])];
  const options = nodes.map((n,i) => option((read(n,config[3][0]) || 'Entry').slice(0,85),i));
  if (config[2]) options.push(option('Add a new entry','new'));
  $('#entry').replaceChildren(...options);
  $('#entry').value = String(selected); showFields();
}
function showFields() {
  const isNew = $('#entry').value === 'new';
  const node = nodes[isNew ? 0 : Number($('#entry').value)];
  const fields = config[3].map((field,i) => {
    const label = document.createElement('label');
    label.textContent = field.label;
    const input = document.createElement(field.accept ? 'input' : 'textarea');
    input.name = 'field' + i;
    if (field.accept) {input.type='file'; input.accept=field.accept; input.required=isNew;}
    else {input.value=isNew ? '' : read(node,field); input.required=true;}
    label.append(input); return label;
  });
  $('#fields').replaceChildren(...fields);
}
$('#open').onclick = async () => {
  try {
    if (!window.showDirectoryPicker) throw Error('Open this editor in desktop Edge or Chrome to select a folder.');
    const folder = await showDirectoryPicker({mode:'readwrite'});
    const handle = await folder.getFileHandle('index.html');
    const source = await (await handle.getFile()).text();
    const parsed = new DOMParser().parseFromString(source,'text/html');
    if (!groups.every(g=>parsed.querySelector(g[1]))) throw Error('Please choose the extracted Mantrol website folder.');
    directory=folder; indexFile=handle; savedSource=source; doc=parsed;
    $('#group').replaceChildren(...groups.map((g,i)=>option(g[0],i)));
    $('#panel').hidden=false; selectGroup(); $('#status').textContent='Opened ' + folder.name;
  } catch(e) { $('#status').textContent=e.message; }
};
$('#group').onchange=()=>selectGroup(); $('#entry').onchange=showFields;
async function write(handle, value) {
  const stream=await handle.createWritable(); await stream.write(value); await stream.close();
}
$('form').onsubmit=async event=>{
  event.preventDefault();
  const save=$('form button'); save.disabled=true;
  try {
    if(await (await indexFile.getFile()).text() !== savedSource) throw Error('The website file changed. Choose the folder again to load the latest version.');
    const isNew=$('#entry').value==='new';
    const i=isNew ? nodes.length : Number($('#entry').value);
    const original=nodes[isNew ? 0 : i];
    const clone=original.cloneNode(true);
    if(isNew){clone.removeAttribute('id');clone.querySelector('small')?.remove();}
    for(const [j,field] of config[3].entries()){
      const input=$('form').elements['field'+j]; const el=target(clone,field);
      let value=input.value.trim();
      if(field.accept){
        const upload=input.files[0]; if(!upload) continue;
        const assets=await directory.getDirectoryHandle('assets');
        const name=crypto.randomUUID()+'-'+upload.name.replace(/[^a-zA-Z0-9._-]/g,'_');
        await write(await assets.getFileHandle(name,{create:true}),upload); value='assets/'+name;
      }
      if(config[0]==='Contact links' && field.attr==='href' && !/^(mailto:|tel:|https:\/\/)/i.test(value)) throw Error('Enter a mailto:, tel: or https:// destination.');
      if(config[0]==='Contact links' && field.attr==='aria-label') el.title=value;
      if(field.attr==='firstText') el.firstChild.textContent=value;
      else if(field.attr) el.setAttribute(field.attr,value);
      else el.textContent=value;
      if(field.accept && clone.matches('.gallery a')) clone.setAttribute('href',value);
    }
    if(clone.matches('article')){const sheet=clone.querySelector('.sheet');sheet.setAttribute('href',clone.querySelector('.line').getAttribute('href'));clone.querySelector('.pdf-preview').src=sheet.getAttribute('href')+'#view=FitH';clone.querySelector('.pdf-preview').title=clone.querySelector('h3').textContent+' drawings';sheet.setAttribute('aria-label','View '+clone.querySelector('h3').textContent+' drawings');}
    if(clone.matches('li')) clone.querySelector('a').setAttribute('aria-label','View '+clone.querySelector('strong').textContent+' PDF');
    if(isNew) nodes.at(-1).after(clone); else original.replaceWith(clone);
    if (clone.matches('.gallery a')) {
      const gallery = clone.parentNode;
      const images = gallery.querySelectorAll(':scope > a').length;
      const videos = gallery.querySelectorAll('video').length;
      gallery.closest('details').querySelector('summary small').textContent = images + (images === 1 ? ' image' : ' images') + (videos ? ' · ' + videos + ' video' : '');
    }
    if (clone.matches('article')) doc.querySelector('#projects summary small').textContent = doc.querySelectorAll('#projects article').length + ' drawing sets';
    const source='<!doctype html>\n'+doc.documentElement.outerHTML;
    await write(indexFile,source); savedSource=source; selectGroup(i); $('#status').textContent='Saved. Open index.html to preview, then upload the updated website folder.';
  } catch(e){if(savedSource){doc=new DOMParser().parseFromString(savedSource,'text/html'); selectGroup();} $('#status').textContent=e.message;}
  finally{save.disabled=false;}
};
