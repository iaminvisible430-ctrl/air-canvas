import{cert,getApps,initializeApp}from"firebase-admin/app";
import{getAuth}from"firebase-admin/auth";
import{getFirestore}from"firebase-admin/firestore";
export function getAdmin(){
 const projectId=process.env.FIREBASE_PROJECT_ID,clientEmail=process.env.FIREBASE_CLIENT_EMAIL,privateKey=process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n");
 if(!projectId||!clientEmail||!privateKey)throw new Error("Firebase Admin credentials are missing.");
 const app=getApps()[0]??initializeApp({credential:cert({projectId,clientEmail,privateKey}),projectId});
 return{app,auth:getAuth(app),db:getFirestore(app)};
}
export async function requireUser(request:Request){
 const cookie=request.headers.get("cookie")?.split(";").map(x=>x.trim()).find(x=>x.startsWith("aircanvas_session="))?.slice("aircanvas_session=".length);
 if(!cookie)throw new Error("UNAUTHENTICATED");
 const{auth}=getAdmin(),u=await auth.verifySessionCookie(decodeURIComponent(cookie),true);
 return{uid:u.uid,email:u.email||null};
}