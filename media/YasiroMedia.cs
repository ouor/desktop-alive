// Lets the wallpaper's buttons control whatever Windows is playing, in any app that supports Windows media controls.
// Listens on 127.0.0.1 only. It calls the Windows media session directly and never sends key presses.
//   YasiroMedia.exe        run in the background
//   YasiroMedia.exe stop   stop the running copy
//   YasiroMedia.exe list   print the current media sessions
//   YasiroMedia.exe dry    run without touching the player, for tests
using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using Windows.Foundation;
using Windows.Media.Control;
class YasiroMedia {
 const int Port=47836;
 const string StopName="YasiroMedia-stop";
 static readonly string Token=Guid.NewGuid().ToString("N");
 static bool dry;
 static T Wait<T>(IAsyncOperation<T> op){
  for(int i=0;op.Status==AsyncStatus.Started&&i<400;i++)Thread.Sleep(5);
  if(op.Status!=AsyncStatus.Completed)throw new TimeoutException();
  return op.GetResults();
 }
 static GlobalSystemMediaTransportControlsSessionManager manager;
 static GlobalSystemMediaTransportControlsSessionManager Manager(){
  return manager??(manager=Wait(GlobalSystemMediaTransportControlsSessionManager.RequestAsync()));
 }
 // Whether the current player accepts each button right now.
 static string Status(){
  bool toggle=dry,next=dry;
  if(!dry)try{
   var session=Manager().GetCurrentSession();
   if(session!=null){
    var c=session.GetPlaybackInfo().Controls;
    toggle=c.IsPlayPauseToggleEnabled||c.IsPlayEnabled||c.IsPauseEnabled;next=c.IsNextEnabled;
   }
  }catch(Exception){manager=null;}
  return "{\"token\":\""+Token+"\",\"toggle\":"+(toggle?"true":"false")+",\"next\":"+(next?"true":"false")+"}";
 }
 // False when nothing is playing or the player refuses, so the display can show the failure.
 static bool Act(bool next){
  if(dry){Console.WriteLine(next?"next":"toggle");return true;}
  try{
   var session=Manager().GetCurrentSession();
   if(session==null)return false;
   return Wait(next?session.TrySkipNextAsync():session.TryTogglePlayPauseAsync());
  }catch(Exception){manager=null;return false;}
 }
 static void Serve(TcpClient client){
  client.ReceiveTimeout=1200;client.SendTimeout=1200;
  var stream=client.GetStream();var bytes=new byte[4096];int n=0;string head="";
  while(n<bytes.Length){
   int count=stream.Read(bytes,n,bytes.Length-n);if(count==0)break;n+=count;
   head=Encoding.ASCII.GetString(bytes,0,n);
   if(head.Contains("\r\n\r\n"))break;
  }
  head=head.ToLowerInvariant();
  // Web sites are refused: only local files send a null or file origin.
  if(!head.Contains("\r\nhost: 127.0.0.1:"+Port+"\r\n"))return;
  if(head.Contains("\r\norigin:")&&!head.Contains("\r\norigin: null\r\n")&&!head.Contains("\r\norigin: file://\r\n"))return;
  string body="{}",code="200 OK";
  if(head.StartsWith("get /status http/"))body=Status();
  else if(head.StartsWith("post /toggle http/")||head.StartsWith("post /next http/")){
   if(!head.Contains("\r\nx-yasiro: "+Token+"\r\n"))code="403 Forbidden";
   else if(!Act(head.StartsWith("post /next")))code="409 Conflict";
  }else if(!head.StartsWith("options /"))code="404 Not Found";
  var reply=Encoding.ASCII.GetBytes("HTTP/1.1 "+code+"\r\nContent-Type: application/json\r\nContent-Length: "+body.Length+"\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Headers: X-Yasiro\r\nAccess-Control-Allow-Methods: GET, POST\r\nAccess-Control-Allow-Private-Network: true\r\nCache-Control: no-store\r\nConnection: close\r\n\r\n"+body);
  stream.Write(reply,0,reply.Length);
 }
 static int Main(string[] args){
  string mode=args.Length>0?args[0]:"";
  if(mode=="list"){
   var current=Manager().GetCurrentSession();
   foreach(var s in Manager().GetSessions()){
    var info=s.GetPlaybackInfo();
    Console.WriteLine((current!=null&&s.SourceAppUserModelId==current.SourceAppUserModelId?"* ":"  ")+s.SourceAppUserModelId+" | "+info.PlaybackStatus+" | toggle="+(info.Controls.IsPlayPauseToggleEnabled||info.Controls.IsPauseEnabled||info.Controls.IsPlayEnabled)+" next="+info.Controls.IsNextEnabled);
   }
   return 0;
  }
  if(mode=="stop"){
   EventWaitHandle running;
   if(!EventWaitHandle.TryOpenExisting(StopName,out running))return 1;
   running.Set();return 0;
  }
  dry=mode=="dry";
  var listener=new TcpListener(IPAddress.Loopback,Port);
  listener.ExclusiveAddressUse=true;
  try{listener.Start();}catch(SocketException){return 1;}
  var stop=new EventWaitHandle(false,EventResetMode.AutoReset,StopName);
  new Thread(delegate(){stop.WaitOne();Environment.Exit(0);}){IsBackground=true}.Start();
  for(;;)try{using(var client=listener.AcceptTcpClient())Serve(client);}
   catch(IOException){}catch(SocketException){}
 }
}
