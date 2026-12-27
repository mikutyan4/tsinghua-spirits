'use strict';
// Print in the render callback, while the WebGL drawing buffer is readable.
const CampusPress=(()=>{
 function print(can,{place,partner,period,wins,badges}){
  const paper=document.createElement('canvas');
  // Layout in points. Constrain the long edge on tall phones and wide monitors.
  const ratio=can.height/can.width, photo=1000*ratio, footer=246+photo;
  const scale=Math.min(2.4,3200/(footer+107),Math.max(1.25,can.width/1000));
  paper.width=Math.round(1080*scale);paper.height=Math.round((footer+107)*scale);
  const c=paper.getContext('2d',{alpha:false});
  const ink='#322139',violet='#522d66',accent='#a7442f',grey='#645964';
  const song='"Songti SC","Noto Serif CJK SC",SimSun,serif';
  const sans='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  const stock=c.createLinearGradient(0,0,paper.width,paper.height);
  stock.addColorStop(0,'#fcf8ed');stock.addColorStop(.6,'#f8f4e8');stock.addColorStop(1,'#f2eada');
  c.fillStyle=stock;c.fillRect(0,0,paper.width,paper.height);
  c.scale(scale,scale);
  c.imageSmoothingQuality='high';
  c.drawImage(can,40,238,1000,photo);
  function text(str,x,y,size,width,font=sans,color=ink,weight=700,align='left'){
   c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.textAlign=align;
   c.fillText(str,x,y,width)
  }
  function bar(x,y,w,h,color=ink){c.fillStyle=color;c.fillRect(x,y,w,h)}
  // Three arches of the old school gate, drawn in the masthead ink.
  function gate(){
   c.save();c.translate(40,53);c.fillStyle=violet;
   c.beginPath();c.moveTo(0,20);c.lineTo(28,20);c.lineTo(28,10);
   c.bezierCurveTo(42,10,38,0,48,0);c.lineTo(66,0);
   c.bezierCurveTo(76,0,72,10,86,10);c.lineTo(86,20);c.lineTo(114,20);
   c.lineTo(114,60);c.lineTo(0,60);c.closePath();
   for(const [x,y,r] of [[17,42,9],[57,41,17],[97,42,9]]){
    c.moveTo(x-r,60);c.arc(x,y,r,Math.PI,Math.PI*2);c.lineTo(x+r,60)
   }
   c.rect(41,11,32,7);c.fill('evenodd');
   bar(-3,62,120,4,violet);bar(-2,17,31,2,violet);bar(85,17,31,2,violet);
   c.restore()
  }
  bar(40,27,1000,3);gate();
  text('清华园精灵报',181,114,75,466,song,violet,900);
  bar(687,51,2,70,grey);
  text('新闻系　／　影像特刊',1040,77,29,324,song,ink,700,'right');
  const date=new Date();
  text(date.getFullYear()+' 年 '+(date.getMonth()+1)+' 月 '+date.getDate()+' 日　·　第 01 版',
   1040,115,20,324,sans,grey,500,'right');
  bar(40,141,1000,5);bar(40,150,1000,1.5);

  bar(40,171,108,44,accent);
  text(period||'校园',94,202,24,94,song,'#fff9ea',700,'center');
  text(place||'清华园',167,208,42,560,song);
  text('摄影　'+partner,1040,203,25,290,sans,violet,700,'right');
  c.strokeStyle=ink;c.lineWidth=1.5;c.strokeRect(35,233,1010,photo+10);

  text('清华园精灵联赛',40,footer+36,25,238,song,violet);
  bar(243,footer+15,2,24,grey);
  text('累计 '+wins+' 胜　·　获得 '+badges+' 枚院徽',265,footer+35,22,415);
  text('© OpenStreetMap contributors',1040,footer+35,19,337,'Arial,sans-serif',grey,400,'right');
  bar(40,footer+57,1000,2);bar(40,footer+63,1000,5);
  return paper.toDataURL('image/jpeg',.95)
 }
 return {print}
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CampusPress;
