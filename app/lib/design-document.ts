export type DesignElement={id:string;type:"rect"|"circle"|"text"|"image"|"line";name:string;left:number;top:number;width:number;height:number;fill:string;stroke?:string;strokeWidth?:number;text?:string;fontSize?:number;fontFamily?:string;angle?:number;opacity?:number;src?:string};
export type DesignDocument={version:1;width:number;height:number;background:string;elements:DesignElement[];updatedAt:number};
export const emptyDocument=():DesignDocument=>({version:1,width:1200,height:800,background:"#f4f1e9",elements:[],updatedAt:Date.now()});
const colorPattern=/^(#[0-9a-fA-F]{3,8}|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\)|transparent)$/;
const finite=(n:unknown,min:number,max:number)=>typeof n==="number"&&Number.isFinite(n)&&n>=min&&n<=max;
export function validateDocument(value:unknown):DesignDocument{
 if(!value||typeof value!=="object")throw Error("Invalid design document");const d=value as DesignDocument;
 if(d.version!==1||!finite(d.width,1,10000)||!finite(d.height,1,10000)||!Array.isArray(d.elements)||d.elements.length>2000)throw Error("Invalid design document schema");
 if(typeof d.background!=="string"||!colorPattern.test(d.background))throw Error("Invalid canvas background");
 const ids=new Set<string>();for(const e of d.elements){if(!e||typeof e!=="object"||!["rect","circle","text","image","line"].includes(e.type))throw Error("Invalid design element type");if(typeof e.id!=="string"||!/^[A-Za-z0-9_-]{1,100}$/.test(e.id)||ids.has(e.id))throw Error("Invalid or duplicate element ID");ids.add(e.id);if(typeof e.name!=="string"||e.name.length>120)throw Error("Invalid element name");if(!finite(e.left,-20000,20000)||!finite(e.top,-20000,20000)||!finite(e.width,0,10000)||!finite(e.height,0,10000))throw Error("Invalid element geometry");if(typeof e.fill!=="string"||!colorPattern.test(e.fill))throw Error("Invalid element fill");if(e.text!==undefined&&(typeof e.text!=="string"||e.text.length>10000))throw Error("Invalid element text");if(e.fontSize!==undefined&&!finite(e.fontSize,6,512))throw Error("Invalid font size");if(e.angle!==undefined&&!finite(e.angle,-36000,36000))throw Error("Invalid angle");if(e.opacity!==undefined&&!finite(e.opacity,0,1))throw Error("Invalid opacity");if(e.src!==undefined&&(typeof e.src!=="string"||!(e.src.startsWith("https://")||/^data:image\/(png|jpeg|webp|gif);base64,/i.test(e.src))))throw Error("Unsafe image source");}
 return d;
}
const allowedPatch=new Set(["name","left","top","width","height","fill","stroke","strokeWidth","text","fontSize","fontFamily","angle","opacity","src"]);
export function applyOperation(doc:DesignDocument,op:{type:string;id?:string;patch?:Partial<DesignElement>;element?:DesignElement}):DesignDocument{
 const next=structuredClone(validateDocument(doc));
 if(op.type==="add"&&op.element){if(next.elements.some(e=>e.id===op.element!.id))throw Error("Duplicate element id");next.elements.push(op.element)}
 else if(op.type==="update"&&op.id&&op.patch){const i=next.elements.findIndex(e=>e.id===op.id);if(i<0)throw Error("Element not found");for(const key of Object.keys(op.patch))if(!allowedPatch.has(key))throw Error("Field cannot be changed: "+key);next.elements[i]={...next.elements[i],...op.patch}}
 else if(op.type==="delete"&&op.id){next.elements=next.elements.filter(e=>e.id!==op.id)}
 else throw Error("Invalid design operation");
 next.updatedAt=Date.now();return validateDocument(next);
}