import { useEffect, useLayoutEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
export function useInventoryNavigation(loading:boolean) {
 const [params,setParams]=useSearchParams();const navigate=useNavigate();const {user}=useAuth();
 const get=(key:string,fallback='')=>params.get(key)??fallback;
 const update=(values:Record<string,string|null>,replace=true)=>setParams(prev=>{const p=new URLSearchParams(prev);Object.entries(values).forEach(([k,v])=>{if(v)p.set(k,v);else p.delete(k);});return p;},{replace,state:replace?window.history.state?.usr:{inventoryParent:true,inventoryAncestors:[...(window.history.state?.usr?.inventoryAncestors??[]),params.toString()]}});
 const leaving=useRef(false);
 const key=`inventory-scroll:${user?.id}:${params.toString()}`;
 useEffect(()=>{const previous=window.history.scrollRestoration;window.history.scrollRestoration='manual';return()=>{window.history.scrollRestoration=previous;};},[]);
 useLayoutEffect(()=>{
  if(loading)return;
  const target=Number(sessionStorage.getItem(key)||0);
  leaving.current=false;
  const save=()=>{if(!leaving.current)sessionStorage.setItem(key,String(window.scrollY));};
  window.scrollTo(0,target);window.addEventListener('scroll',save);
  return()=>{window.removeEventListener('scroll',save);};
 },[key,loading]);
 const descend=(values:Record<string,string|null>)=>{leaving.current=true;sessionStorage.setItem(key,String(window.scrollY));update(values,false);};
 const back=(values:Record<string,string|null>)=>{
  const ancestors:string[]=window.history.state?.usr?.inventoryAncestors??[];
  if('view' in values){
   const target=values.view||'types';if(get('view','types')===target)return;
   for(let i=ancestors.length-1;i>=0;i--){if((new URLSearchParams(ancestors[i]).get('view')||'types')===target){navigate(-(ancestors.length-i));return;}}
  }else if(window.history.state?.usr?.inventoryParent){navigate(-1);return;}
  update(values);
 };
 return {get,update,descend,back};
}
