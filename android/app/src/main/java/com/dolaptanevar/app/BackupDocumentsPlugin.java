package com.dolaptanevar.app;

import android.app.Activity;
import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name="BackupDocuments")
public class BackupDocumentsPlugin extends Plugin {
 private static final int MAX=2000000;
 @PluginMethod public void save(PluginCall call){
  String text=call.getString("text");
  if(text==null||text.getBytes(StandardCharsets.UTF_8).length>MAX){call.reject("Yedek boyutu geçersiz.");return;}
  Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,"dolapta-ne-var-sifreli-yedek.json");
  startActivityForResult(call,intent,"saved");
 }
 @ActivityCallback private void saved(PluginCall call,ActivityResult result){
  if(call==null)return;
  if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null){call.resolve(new JSObject().put("cancelled",true));return;}
  try(OutputStream stream=getContext().getContentResolver().openOutputStream(result.getData().getData(),"wt")){
   if(stream==null)throw new IOException();stream.write(call.getString("text","").getBytes(StandardCharsets.UTF_8));
  }catch(Exception e){call.reject("Yedek dosyası kaydedilemedi.");return;}
  call.resolve(new JSObject());
 }
 @PluginMethod public void open(PluginCall call){startActivityForResult(call,new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),"opened");}
 @ActivityCallback private void opened(PluginCall call,ActivityResult result){
  if(call==null)return;
  if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null){call.resolve(new JSObject().put("cancelled",true));return;}
  try(InputStream input=getContext().getContentResolver().openInputStream(result.getData().getData());ByteArrayOutputStream output=new ByteArrayOutputStream()){
   if(input==null)throw new IOException();byte[] bytes=new byte[8192];int count,total=0;
   while((count=input.read(bytes))!=-1){total+=count;if(total>MAX){call.reject("Dosya en fazla 2 MB olabilir.");return;}output.write(bytes,0,count);}
   call.resolve(new JSObject().put("text",output.toString(StandardCharsets.UTF_8.name())));
  }catch(Exception e){call.reject("Yedek dosyası okunamadı.");}
 }
}
