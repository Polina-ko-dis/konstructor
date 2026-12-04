import React,{useEffect,useRef,useState} from 'react';
import {Badge,Button,DialogWindow,Icon,InfoAlert,Label,Loader,ModalWindow,Radio,Row,Text,Tile} from '@reactor/reactor';
import SidebarWindow from './GuardedSidebar';
import IconPickerSidebar from './IconPickerSidebar';
import {widgetPictures,widgetIconDirectory,defaultWidgetIcon} from './widgetIcons';

const positionOptions=[
 {id:'middle-left',text:'Слева по центру'},
 {id:'middle-right',text:'Справа по центру'},
 {id:'bottom-left',text:'Слева внизу'},
 {id:'bottom-right',text:'Справа внизу'}
];
const sizes=[{id:'S'},{id:'M'},{id:'L'}];
const displayDialogSize=()=>({minWidth:600,maxWidth:600});
const unsavedHeader='Изменения не сохранены!';
const chatSettingsUrl='https://www.qatl.ru/app/AiChatExtranet/#/opportunity/AiChatManagement/';

export default function SiteWidgetSettings({onSaved,onNotify,variant='single'}){
 const singleWidget=variant==='single';
 const positions=positionOptions;
 const [open,setOpen]=useState(false);
 const [picker,setPicker]=useState(false);
 const [unsavedConfirmation,setUnsavedConfirmation]=useState(false);
 const [displayConfirmation,setDisplayConfirmation]=useState(null);
 const displayConfirmOpen=displayConfirmation!==null;
 const deactivating=displayConfirmation==='deactivate';
 const confirmationHeader=deactivating?'Деактивация виджета':'Включить виджет на сайте?';
 const ConfirmationWindow=deactivating?DialogWindow:ModalWindow;
 const [enabled,setEnabled]=useState(false);
 const [activating,setActivating]=useState(false);
 const activationAttempted=useRef(false);
 const activationTimer=useRef(null);
 useEffect(()=>()=>clearTimeout(activationTimer.current),[]);
 const [settings,setSettings]=useState({position:'bottom-right',icon:defaultWidgetIcon,size:'M',text:'Услуги для вашего проживания'});
 const [draft,setDraft]=useState(settings);
 const [hasSaved,setHasSaved]=useState(false);
 const dirty=draft.icon!==settings.icon||draft.size!==settings.size||draft.position!==settings.position||draft.text!==settings.text;
 const canPreview=hasSaved&&!dirty;
 const previewDisabledHint='Сохраните изменения перед просмотром';
 const trigger=useRef(null);
 const activationTrigger=useRef(null);
 const iconTrigger=useRef(null);
 const returnToControl=useRef(null);
 const body=useRef(null);
 const visible=useRef(false);
 const changeOpen=value=>{visible.current=value;if(value)setDraft(settings);else{setPicker(false);setDisplayConfirmation(null);setUnsavedConfirmation(false);returnToControl.current=null}setOpen(value);if(!value)requestAnimationFrame(()=>{if(!visible.current)trigger.current?.focus()})};
 const requestClose=()=>{
  if(!dirty){changeOpen(false);return}
  returnToControl.current=document.activeElement;
  setUnsavedConfirmation(true);
 };
 const previewLink={href:singleWidget?'https://polina-ko-dis.github.io/widget-test/d-solo/':'https://polina-ko-dis.github.io/widget-test/c/',target:'_blank',rel:'noopener noreferrer'};
 const saveSettings=()=>{setSettings({...draft});setHasSaved(true);onSaved()};
 const changeEnabled=value=>{if(activating)return;returnToControl.current=activationTrigger.current;setDisplayConfirmation(value?'activate':'deactivate')};
 const closeDisplayConfirmation=()=>setDisplayConfirmation(null);
 const confirmDisplayChange=()=>{
  if(activationTimer.current!==null)return;
  closeDisplayConfirmation();
  if(deactivating){setEnabled(false);onSaved();return}
  const firstAttempt=!activationAttempted.current;
  activationAttempted.current=true;
  setActivating(true);
  activationTimer.current=setTimeout(()=>{
   activationTimer.current=null;
   setActivating(false);
   if(firstAttempt){onNotify('Не удалось включить виджет на сайте. Попробуйте ещё раз','danger',{persistent:true});return}
   setEnabled(true);
   onNotify('Виджет включён на сайте');
  },10000);
 };
 const appearanceText='Цвет виджета будет соответствовать цвету кнопок с вашего Модуля бронирования Travelline. Отображение виджета на сайте можно проверить после сохранения настроек.';
 // The installed Reactor sidebar does not move or contain focus itself.
 useEffect(()=>{
  const confirmationOpen=unsavedConfirmation||displayConfirmOpen;
  const confirmationActions=unsavedConfirmation?'.widget-unsaved-actions':'.widget-display-confirmation-actions';
  if(!open&&!confirmationOpen){
   const frame=requestAnimationFrame(()=>{returnToControl.current?.focus();returnToControl.current=null});
   return()=>cancelAnimationFrame(frame);
  }
  let card;
  const containFocus=event=>{
   if(event.key!=='Tab')return;
   const controls=[...card.querySelectorAll('[tabindex="0"],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])')].filter(control=>control.getAttribute('aria-disabled')!=='true');
   const first=controls[0],last=controls[controls.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}
  };
  const frame=requestAnimationFrame(()=>{
   if(!visible.current&&!confirmationOpen)return;
   // The installed DialogWindow does not forward tag to its card; locate it through our footer.
   card=confirmationOpen?document.querySelector(confirmationActions)?.closest('[class*="_popup_"]'):picker?document.querySelector('[tag="widget-icon-picker"]'):body.current?.closest('[tag="site-widget-settings"]');
   if(!card)return;
   if(confirmationOpen)card.setAttribute('tag',unsavedConfirmation?'widget-unsaved-confirmation':deactivating?'widget-deactivation-confirmation':'widget-activation-confirmation');
   card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label',unsavedConfirmation?unsavedHeader:displayConfirmOpen?confirmationHeader:picker?'Выберите иконку':'Настройка виджета услуг');
   const initialFocus=confirmationOpen?card.querySelector(confirmationActions+' [tabindex="0"]'):picker?(card.querySelector('[role="radio"][aria-checked="true"]')||card.querySelector('[role="radio"]')):returnToControl.current||iconTrigger.current;
   initialFocus?.focus();
   if(!confirmationOpen)returnToControl.current=null;
   card.addEventListener('keydown',containFocus);
  });
  return()=>{cancelAnimationFrame(frame);card?.removeEventListener('keydown',containFocus)};
 },[open,picker,displayConfirmation,unsavedConfirmation]);
 const selectPosition=position=>{if(singleWidget)setDraft(value=>({...value,position}))};
 const navigatePositions=event=>{
  const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
  if(step===undefined&&event.key!=='Home'&&event.key!=='End')return;
  event.preventDefault();
  const index=event.key==='Home'?0:event.key==='End'?positions.length-1:(positions.findIndex(p=>p.id===draft.position)+step+positions.length)%positions.length;
  selectPosition(positions[index].id);
  event.currentTarget.querySelectorAll('[role="radio"]')[index]?.focus();
 };
 const selectSize=size=>setDraft(value=>({...value,size}));
 const navigateSizes=event=>{
  const step={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[event.key];
  if(step===undefined&&event.key!=='Home'&&event.key!=='End')return;
  event.preventDefault();
  const index=event.key==='Home'?0:event.key==='End'?sizes.length-1:(sizes.findIndex(size=>size.id===draft.size)+step+sizes.length)%sizes.length;
  selectSize(sizes[index].id);
  event.currentTarget.querySelectorAll('[role="radio"]')[index]?.focus();
 };
 return <div className="widget-display-card" role="group" aria-label="Виджет витрины услуг">
  <Tile>
   <div className="widget-display-actions" aria-busy={activating}>
    <div className="widget-display-summary">
     <div role="status"><Badge filled color={enabled?'success':'neutral'} text={enabled?'ПОДКЛЮЧЕН':'ОТКЛЮЧЁН'}/></div>
     <Text text="Виджет витрины услуг"/>
    </div>
    <div className="widget-display-controls">
     {activating&&<span className="widget-activation-progress" role="status" aria-label="Включение виджета"><Loader small/></span>}
     <Button ref={activationTrigger} text={enabled?'Отключить':'Включить'} disabled={activating} onClick={()=>changeEnabled(!enabled)}/>
     <Button icon="eye" aria-label="Посмотреть виджет на сайте" hint="Посмотреть виджет на сайте" disabled={activating} link={activating?undefined:previewLink}/>
     <Button ref={trigger} icon="settings" role="button" aria-label="Настройки виджета" hint="Настройки виджета" disabled={activating} onClick={()=>changeOpen(true)}/>
    </div>
   </div>
  </Tile>
  <SidebarWindow tag="site-widget-settings" header="Настройка виджета услуг" width={600} shifted={picker} state={[open,value=>value?changeOpen(true):requestClose()]} trigger={<span/>} footer={({close})=><div className="widget-settings-footer">
  <Button type="primary" text={enabled?'Сохранить и опубликовать':'Сохранить'} onClick={saveSettings}/>
  <Button text="Предпросмотр" disabled={!canPreview} disabledHint={previewDisabledHint} link={canPreview?previewLink:undefined}/>
  <Button text="Отменить" onClick={close}/>
 </div>}>
  <div className="widget-settings-body" ref={body}>
   <section className="widget-position-section" aria-labelledby="widget-appearance-heading">
    <div id="widget-appearance-heading"><Text text="Внешний вид" typography="subtitle"/></div>
    <div className="form-row">
     <Label text="Иконка"/>
     <div className="illustration-field">
      {draft.icon&&<img className="chosen-picture" src={import.meta.env.BASE_URL+widgetIconDirectory+'/'+draft.icon+'.svg'} alt={widgetPictures.find(([id])=>id===draft.icon)?.[1]}/>}
      <Button ref={iconTrigger} type="link" text={draft.icon?'Изменить':'Выбрать'} onClick={()=>setPicker(true)}/>
     </div>
    </div>
    {singleWidget&&<div className="form-row widget-size-row">
     <div id="widget-size-label"><Label text="Размер"/></div>
     <div className="widget-size-options" role="radiogroup" aria-labelledby="widget-size-label" onKeyDown={navigateSizes}>
      {sizes.map(size=><Radio key={size.id} label={size.id} aria-label={size.id} role="radio" aria-checked={draft.size===size.id} tabIndex={draft.size===size.id?0:-1} value={draft.size===size.id} onChange={()=>selectSize(size.id)}/>)}
     </div>
    </div>}
   </section>
   <section className="widget-position-section" aria-labelledby="widget-position-heading">
    <div id="widget-position-heading"><Text text="Расположение на экране" typography="subtitle"/></div>
    {!singleWidget&&<div id="widget-chat-position-note"><InfoAlert text={`<strong>Виджет отображается вместе с ИИ-помощником</strong><br/>Настроить общее положение на сайте можно <a href="${chatSettingsUrl}" target="_blank" rel="noopener noreferrer"><u>в разделе Помощник</u></a>`}/></div>}
    {singleWidget&&<div className="widget-position-grid" role="radiogroup" aria-labelledby="widget-position-heading" onKeyDown={navigatePositions}>
     {positions.map(position=><div className="widget-position-option widget-position-option-selectable" key={position.id} onClick={event=>{selectPosition(position.id);event.currentTarget.querySelector('[role="radio"]')?.focus()}}>
      <Row noGrow alignItems="center" gap={8}>
       <Radio label={position.text} aria-label={position.text} role="radio" aria-checked={draft.position===position.id} tabIndex={draft.position===position.id?0:-1} value={draft.position===position.id} onChange={()=>selectPosition(position.id)}/>
      </Row>
      <div className={'widget-position-preview widget-position-'+position.id} aria-hidden="true">
       <span className="widget-position-site-header"/>
       <span className="widget-position-site-banner"/>
       <span className="widget-position-site-cards"><span/><span/><span/></span>
       <span className="widget-position-marker"/>
      </div>
     </div>)}
    </div>}
   </section>
  </div>
  {picker&&<IconPickerSidebar tag="widget-icon-picker" cancelText="Отменить" width={600} infoText={appearanceText} imageDirectory={widgetIconDirectory} pictures={widgetPictures} value={draft.icon} onApply={icon=>{setDraft(value=>({...value,icon}));setPicker(false)}} onClose={()=>setPicker(false)}/>}
  <DialogWindow type="warning" header={unsavedHeader} title="У вас есть не сохраненные данные. Если вы уйдете, введенные данные не будут сохранены." size={displayDialogSize} trigger={<span/>} state={[unsavedConfirmation,setUnsavedConfirmation]} footer={<div className="unsaved-actions widget-unsaved-actions">
   <Button type="primary" text="Сохранить и уйти" onClick={()=>{saveSettings();changeOpen(false)}}/>
   <Button text="Уйти без сохранения" onClick={()=>changeOpen(false)}/>
   <Button text="Остаться" onClick={()=>setUnsavedConfirmation(false)}/>
  </div>}/>
  </SidebarWindow>
  <ConfirmationWindow {...(deactivating?{type:'warning',title:'Отключить виджет?'}:{})} tag={deactivating?'widget-deactivation-confirmation':'widget-activation-confirmation'} header={confirmationHeader} size={displayDialogSize} trigger={<span/>} state={[displayConfirmOpen,value=>{if(!value)closeDisplayConfirmation()}]} footer={<div className="unsaved-actions widget-display-confirmation-actions">
   <Button type="primary" text={deactivating?'Отключить':'Включить'} onClick={confirmDisplayChange}/>
   {!deactivating&&<Button text="Предпросмотр" onClick={()=>{window.open(previewLink.href,'_blank','noopener,noreferrer');closeDisplayConfirmation()}}/>}
   <Button text={deactivating?'Закрыть':'Отменить'} onClick={closeDisplayConfirmation}/>
  </div>}>
   {deactivating?<Text text="После деактивации виджет витрины пропадёт с сайта."/>:<Row gap={24}><Icon color="info" name="info" size="lg"/><Text text="Он станет доступен гостям. Проверьте в предпросмотре, не перекрывает ли виджет другие кнопки и чаты на сайте"/></Row>}
  </ConfirmationWindow>
 </div>;
}
