import type { CookingStep, Recipe } from './types'

type Role = 'p'|'a'|'v'|'g'|'b'|'f'|'l'|'s'|'t'|'d'|'w'|'h'
export type CountryRecipeDefinition = {
  id:string;countryCode:string;cuisine:string;region:string;title:string;article:string;method:string
  minutes:number;cookMinutes:number;ingredients:[string,number,string,Role][];prep:string;finish:string;referenceUrl?:string
}
type WrittenStep = CookingStep & { brief:string }
const makeStep=(title:string,brief:string,doneWhen:string,minutes?:number,explanation=''):WrittenStep=>({title,brief,instruction:brief+(explanation?' '+explanation:''),doneWhen,...(minutes?{minutes}:{})})
const poultryCheck='Termometreyle en kalın tavuk/hindi parçasının merkezinde en az 74 °C ölç.'
const minceCheck='En büyük kıymalı parçanın merkezinde termometreyle en az 71 °C ölç.'
const fishCheck='Balığın merkezinde en az 63 °C ölç; et saydam olmamalı ve çatalla ayrılmalı.'
const beefCheck='Bütün parça kırmızı etin merkezinde en az 63 °C ölç ve en az 3 dakika dinlendir.'
const casseroleCheck='Yeniden ısıtılan veya fırın kabında birleşen yemeğin merkezinde en az 74 °C ölç.'
const eggCheck='Yumurta tamamen tutmalı; yumurtalı yemeğin merkezinde en az 71 °C ölç.'

function proteinCheck(row:CountryRecipeDefinition){
 const names=row.ingredients.filter(([, , ,role])=>role==='p'||role==='h').map(([name])=>name.toLocaleLowerCase('tr')).join(' ')
 if(/pişmiş|konserve|jambon/.test(names))return casseroleCheck
 if(/tavuk|hindi/.test(names))return poultryCheck
 if(/kıyma/.test(names))return minceCheck
 if(/balık|somon|morina|istavrit/.test(names))return fishCheck
 if(/dana|kuzu|keçi/.test(names))return beefCheck
 if(/yumurta/.test(names))return eggCheck
 return ''
}

export function makeCountryRecipe(row:CountryRecipeDefinition):Recipe {
 const group=(role:Role)=>row.ingredients.filter(item=>item[3]===role).map(item=>item[0])
 const list=(...roles:Role[])=>roles.flatMap(group).join(', ')
 const exists=(role:Role)=>group(role).length>0
 const c=row.cookMinutes,m=row.method,safe=proteinCheck(row)
 const steps:WrittenStep[]=[]
 let equipment=['Kesme tahtası','Tencere','Kaşık'],category='Ana yemek'
 const add=(title:string,brief:string,check:string,minutes?:number,extra='')=>steps.push(makeStep(title,brief,check,minutes,extra))
 const warmBase=()=>add('Aromalı tabanı hazırla',exists('f')?`Yağın bir bölümüyle şu malzemeleri orta ateşte yumuşat: ${list('a')||list('v')}.`:`Şu malzemeleri ölçülü sıvının küçük bölümüyle hafifçe yumuşat: ${list('a')||list('v')||list('p')}.`,'Malzemeler çiğ sertliğini kaybeder; sarımsak ve baharatlar yanıp kararmamıştır.',undefined,'Arada karıştır; tencere kurursa ölçülü sıvıdan biraz ekle.')
 const season=()=>exists('s')?`Baharat ve sos grubunu ekle: ${list('s')}. `:''

 if(['salad','coldSoup','breadSalad','potatoSalad'].includes(m)){
  category=m==='coldSoup'?'Çorba':'Salata';equipment=['Kesme tahtası','Geniş kase','Süzgeç']
  if(m==='potatoSalad')add('Patatesi haşla',`Patatesi su içinde tamamen yumuşayana kadar haşla, ılıtıp dilimle.`,'Çatal rahat girer; dilimler karıştırılınca hemen dağılmaz.',c)
  else if(m==='coldSoup')add('Soğuk tabanı hazırla',`Şu sıvıyı pürüzsüzce karıştır: ${list('l')}.`,'Taban soğuktur; pıhtı veya topak görünmez.')
  else if(m==='breadSalad')add('Ekmeği hazırla',`Ekmeği lokmalara ayır; ön hazırlıktaki ılık peynirli karışımı hazırla.`,'Ekmek yenebilecek küçük parçalar, karışım pürüzsüzdür.')
  else add('Malzemeleri doğra',`Sebze, aromatik ve hazır pişmiş malzemeleri küçük veya tarif notundaki boyda hazırla: ${list('v','a','g','b','p')}.`,'Malzemeler yıkanıp süzülmüş; ön haşlama gerekenler tamamen pişmiştir.')
  add('Lezzetini birleştir',`Sos, yağ ve baharatları karıştır; hazırladığın ana malzemelerle nazikçe birleştir. ${season()}`,'Malzemeler sosla eşit kaplanır; fazla ezilip püre olmaz.')
  if(exists('t'))add('Üst malzemeleri ayır',`Servis için şu malzemeleri hazırla: ${list('t')}.`,'Peynir, yeşillik veya yumurta yenmeye hazırdır.')
 }else if(['beanStew','bakedBeans','lentilStew','vegetableStew','beanSoup','vegetableSoup','greens','greensSoup','greenSoup','peanutGreens','flourStew','cheeseStew'].includes(m)){
  category=['beanSoup','vegetableSoup','greensSoup','greenSoup'].includes(m)?'Çorba':m==='greens'?'Hafif':'Ana yemek'
  equipment=['Tencere','Süzgeç','Kaşık'];warmBase()
  if(m==='bakedBeans'){
   equipment=['Tava','Fırın kabı','Fırın eldiveni']
   add('Fırın kabına al',`Tamamen haşlanmış fasulyeyi soğanlı taban, baharatlar ve ölçülü sıvıyla karıştır. ${season()}`,'Fasulye yumuşaktır; kapta taşma payı vardır.')
   add('Fırında yoğunlaştır',`190 °C fırında yaklaşık ${c} dakika pişir; gerekirse az sıcak su ekle.`,'Sos koyulaşır; fasulye tamamen kurumamıştır.',c)
  }else if(m==='flourStew'){
   add('Unu aç',`${list('g')} malzemesini ölçülü sıvının küçük, soğuk bir bölümüyle topaksız aç.`,'Karışım içinde kuru un adası kalmaz.')
   add('Kıvamını pişir',`${season()}Kalan sıvıyı ekle; açtığın unu ince akıtarak ve karıştırarak kısık ateşte ${c} dakika pişir.`,'Çiğ un tadı kalmaz; karışım kaşıktan koyu ama akıcı dökülür.',c)
  }else if(m==='greenSoup'){
   add('Tabanı yumuşat',`Patates ve ölçülü sıvıyı ekle; hafif kaynatarak ${c} dakika pişir. ${season()}`,'Patates kolay ezilir.',c)
   add('Yaprakları ekle',`Ocağı kapatıp patatesli tabanı pürüzsüzleştir; ince kesilmiş yaprakları ekleyip 8–10 dakika daha pişir.`,'Yapraklar çiğ sertliğini kaybeder.',10,'El blenderını sıvının içinde çalıştırarak sıçramayı önle.')
  }else if(m==='cheeseStew'){
   add('Biberi yumuşat',`${list('v')} ile ölçülü sıvıyı ekle; orta-kısık ateşte ${c} dakika pişir.`,'Biber rahatça bükülür.',c)
   add('Peyniri erit',`Ateşi kısıp ${list('t')} ekle; yavaşça karıştırarak erit.`,'Peynir sos içinde erir; dibi yanmaz.')
  }else if(m==='peanutGreens'){
   add('Sosu hazırla',`Ön hazırlıktaki püre hâline getirilmiş ${list('b')} ile ölçülü sıvı ve baharatları ekle. ${season()}`,'Tohum veya fıstık püresi sıvıya dağılır; iri kuru topak kalmaz.')
   add('Sebzeyle pişir',`Sebzeleri ekleyip kısık ateşte ${c} dakika pişir; ince yaprakları son 5 dakikaya ayır.`,'Sebzeler yumuşar; sos çiğ tat bırakmaz.',c,'Dibini düzenli sıyır; koyulaşırsa az sıcak suyla aç.')
  }else{
   const ingredients=list('v','g','b')
   add('Malzemeleri ekle',`Şu malzemeleri ve ölçülü sıvıyı ekle: ${ingredients}. ${season()}`,'Tencerede malzemeler eşit dağılmıştır; kuru bakliyat gereken ön işlemden geçmiştir.')
   add('Hafif kaynatarak pişir',`Kaynamaya başlayınca ateşi kıs; arada karıştırarak yaklaşık ${c} dakika pişir.`,'Sebze ve tanelerin merkezinde çiğ sertlik kalmaz; sos isteğine göre koyulaşır.',c,'Yapraklı sebzeyi ve çok ince yeşillikleri son birkaç dakikada ekle. Ürün ambalajındaki süre farklıysa onu esas al.')
  }
 }else if(['meatStew','chickenStew','peanutStew','seedStew','meatPotato','meatGrainSoup','meatNoodles','meatRice','wheatChicken'].includes(m)){
  equipment=['Kalın tabanlı tencere','Kaşık','Mutfak termometresi']
  if(m==='wheatChicken'){
   add('Tavuk ve buğdayı başlat',`Önceden ıslatılmış buğday, tavuk ve ölçülü suyu tencereye koy. ${season()}`,'Su malzemeleri örter; taşma payı vardır.')
   add('Yavaş pişir',`Kaynama başlayınca kıs; ${c} dakika, buğday tamamen yumuşayana kadar pişir.`,'Buğday ezilebilir; '+poultryCheck,c)
   add('Lifleri birleştir',`Tavuğu çıkarıp didikle; buğdaya geri koyup karıştırarak yoğun, kremamsı kıvam elde et.`,'Bütün sert buğday taneleri kalmaz.')
  }else{
   add('Etli tabanı başlat',exists('f')?`Yağın bir bölümünde ${list('p')} parçalarına renk ver; sonra aromatikleri ekle: ${list('a')||'ön hazırlıktaki malzemeler'}.`:`Et ve aromatikleri tencereye al: ${list('p','a')}.`,'Tavada yanmış siyah parçalar oluşmaz; çiğ etle temas eden gereçleri pişmiş yemek için temizlemeden kullanma.')
   const soupBase=row.ingredients.filter(([name,,,role])=>role==='v'&&/domates|kapya|biber/i.test(name)).map(([name])=>name)
   const laterVeg=row.ingredients.filter(([name,,,role])=>role==='v'&&!soupBase.includes(name)).map(([name])=>name)
   const firstTime=['meatRice','meatNoodles','meatGrainSoup'].includes(m)?c:Math.max(10,c-(laterVeg.length||['peanutStew','seedStew'].includes(m)?15:0))
   add('Eti yumuşat',`Ölçülü sıvıyı${soupBase.length?' ve '+soupBase.join(', '):''} ekle. ${season()}Kaynamaya başlayınca kıs; yaklaşık ${firstTime} dakika pişir.`,'Etin yumuşaklığını çatalla kontrol et; gerekirse sıcak su ekleyerek süreyi uzat.',firstTime)
   if(m==='meatRice'){
    add('Pirinci ekle',`Yıkanıp süzülmüş ${list('g')} ile sebzeleri ekle. Pirincin paketine uygun sıvı seviyesini ayarla; kısık ateşte yaklaşık 20 dakika pişir.`,'Pirinç yumuşar; dipte serbest su kalmaz. '+safe,20,'Eti yumuşamadan pirinci ekleme; gerekirse pişmiş eti kısa süre ayrı tut.')
    add('Dinlendir',`Ocağı kapat; kapağı açmadan 10 dakika dinlendir.`,'Taneler çatalla nazikçe ayrılabilir.',10)
   }else if(m==='meatNoodles'){
    add('Erişteyi pişir',`Et yumuşayınca çıkar. ${list('g')} malzemesini et suyunda ambalaj süresine göre pişir; soğanı da yumuşat.`,'Erişte merkezinde çiğ un çizgisi kalmaz; et yumuşaktır.')
   }else if(m==='meatGrainSoup'){
    add('Tahılı ekle',`Et yumuşayınca ${list('g')} ve kalan sebzeyi ekle; tahılın paket süresine göre pişir.`,'Tahıl ve et birlikte yumuşaktır. '+safe,/firik/i.test(list('g'))?25:10)
   }else{
    if(laterVeg.length||m==='meatPotato')add('Sebzeleri tamamla',`Şu sebzeleri ekleyip yaklaşık 15–20 dakika daha pişir: ${[...laterVeg,...(m==='meatPotato'?group('g'):[])].join(', ')}.`,'Kök sebzelere çatal rahat girer; yapraklıları son birkaç dakikada ekle.',15)
    if(['peanutStew','seedStew'].includes(m))add('Sosu bağla',`Ön hazırlıktaki ${list('b')} püresini bir kepçe sıcak pişme suyuyla açıp tencereye karıştır; 10 dakika hafif pişir.`,'Sos topaksız ve çiğ tatsızdır; dibe tutmaz. '+safe,10)
    else add('Pişmeyi kontrol et',`En kalın et parçasını ve sosun kıvamını kontrol et; gerekirse az sıcak suyla ayarla.`,safe||'Et çatal altında kolayca ayrılır.')
   }
  }
 }else if(['ricePilaf','riceLentils','coconutRice','tomatoRice','milkRice','riceBalls','chickenRiceCream'].includes(m)){
  equipment=['Kapaklı tencere','Süzgeç','Çatal']
  if(m==='chickenRiceCream'){
   add('Tavuğu haşla',`Tavuğu su ve aromatiklerle yaklaşık ${c} dakika hafif kaynat; pişince çıkar ve suyunu süz.` ,poultryCheck,c)
   add('Pirinci yumuşat',`Pirinci süzülmüş tavuk suyunda, paketindeki oranı esas alarak yaklaşık 20 dakika pişir.`,'Pirinç çok yumuşar; az miktarda su kalabilir.',20)
   add('Sütle bağla',`Sütü azar azar ekleyip kısık ateşte karıştır; tereyağını en son ekle.`,'Sütlü pirinç kaşıktan ağır akar; dipte yanık oluşmaz.')
  }else{
   if(exists('a'))warmBase()
   if(m==='tomatoRice')add('Domatesli tabanı pişir',`Sebze püresi ve salçayı yağda 12–15 dakika karıştırarak koyulaştır.`,'Çiğ domates kokusu azalır; fazla su belirgin biçimde çekilir.',12)
   add('Tahılı başlat',`${list('g')} ve ${list('l')||'ölçülü sıvıyı'} tencereye al.${exists('b')?(row.countryCode==='BD'?' Yıkanmış kabuksuz sarı maş fasulyesini birlikte pişirmek üzere ekle.':' Ön hazırlıkta haşladığın bakliyatı da ekle: '+list('b')+'.'):''} ${season()}`,'Malzemeler eşit dağılır; tencerede taşma payı vardır.')
   add('Kısık ateşte pişir',`Kaynadığında kapağı kapatıp kıs; yaklaşık ${c} dakika veya ürünün talimatına göre pişir.`,'Taneler sert değildir; taneli pilavlarda dipte serbest su kalmaz.',c,'Pişirme sırasında sürekli karıştırma. Süt içeren karışımın dibini gerektiğinde kontrol et.')
   if(m==='milkRice')add('Hindistan cevizi sütünü ekle',`Pirinç yumuşayınca sütü ekle; kısık ateşte 8–10 dakika karıştırarak çektir.`,'Karışım bastırıldığında şeklini korur.',8)
   else if(m!=='riceBalls')add('Demlendir',`Ocağı kapatıp kapağı kapalı 10 dakika dinlendir; sonra çatalla havalandır.`,'Taneler ezilmeden ayrılır.',10)
  }
 }else if(['friedRice','noodleStir','riceBowl','noodleSoup','fishNoodleSoup','coldNoodles','fishRice','koshari'].includes(m)){
  equipment=['Geniş tava veya tencere','Süzgeç','Maşa']
  if(m==='friedRice'){
   warmBase();add('Sebzeleri çevir',`Doğranmış sebzeyi orta-yüksek ateşte 4–5 dakika çevir. ${season()}`,'Sebze hafif yumuşar; yanmış siyah yüzey oluşmaz.',4)
   add('Pirinçle birleştir',`Önceden pişmiş ${list('g','b','p')} malzemelerini ekleyip ${c} dakika çevir.`,'Her tarafı buhar çıkaracak kadar sıcaktır; yeniden ısıtılan yemeğin merkezi en az 74 °C olmalıdır.',c,'Yeni pişmiş sıcak veya tezgahta gece kalmış pirinç yerine buzdolabında güvenle saklanmış pirinç kullan.')
  }else if(m==='coldNoodles'){
   add('Erişteyi haşla',`Erişteyi ambalaj talimatıyla pişir; soğuk suyla durulayıp çok iyi süz.`,'Erişte pişmiştir ama lapa olmamıştır.',c)
   add('Soğuk tabanı karıştır',`${list('l','s')} malzemelerini karıştırıp buzdolabında soğuk tut.`,'Çorba tabanı soğuktur; hazır ürün güvenle saklanmıştır.')
  }else if(['noodleSoup','fishNoodleSoup'].includes(m)){
   warmBase();add('Suyu lezzetlendir',`Ölçülü sıvı, sos ve baharatı ekleyip ${c} dakika hafif kaynat. ${season()}`,'Baharat aroması sıvıya geçer; aşırı kaynayıp suyu tükenmez.',c)
   add('Erişte ve proteini hazırla',`Erişteyi ayrı, paket süresine göre pişir. Proteini çorbada tamamen pişir veya önceden pişmişse iyice ısıt: ${list('p')}.`,safe||'Erişte yumuşaktır; çorba tamamen sıcaktır.',m==='fishNoodleSoup'?12:undefined)
  }else if(m==='fishRice'){
   add('Balığı ve sebzeyi pişir',`Yağ, aromatik, sebze, sos ve ölçülü suyla taban yap; balığı son 12–15 dakikada ekleyip pişince ayrı sıcak kapta tut.` ,fishCheck,15)
   add('Pirinci sosta pişir',`Sebzeleri de çıkar; pirinci soslu sıvıda ambalaj oranına göre ${c} dakika pişir.`,'Pirinç merkezinde çiğ sertlik kalmaz.',c)
  }else if(m==='koshari'){
   add('Sosu pişir',`Domates, sarımsak, sirke ve baharatlarla orta-kısık ateşte ${c} dakika sos yap.`,'Domates çiğ tadını kaybeder; sos hafif koyulaşır.',c)
   add('Bileşenleri hazırla',`Ön hazırlıkta belirtilen pişmiş pirinç ve bakliyatı iyice ısıt; makarnayı paket süresince ayrı haşla.`,'Tüm bileşenler tamamen pişmiş ve sıcaktır.')
   add('Soğanı kızart',`İnce soğanı yağın kalan bölümüyle altın rengi olana kadar çevir.`,'Soğan yanmadan kızarır.')
  }else if(m==='riceBowl'){
   add('Sebzeleri ayrı çevir',`Sebzeleri az yağlı tavada küçük partilerle çevir; pişenleri birbirine karıştırmadan ayır.`,'Her sebze yumuşar; renkleri ve ayrı dokuları korunur.',c)
   add('Kaseyi hazırla',`Pişmiş pirinci iyice ısıt; yumurtayı tamamen pişir ve sos malzemelerini karıştır.` ,eggCheck)
  }else{
   add('Erişteyi hazırla',`Erişteyi paket talimatına göre hazırlayıp süz; yapışmasını önlemek için bekletme.`,'Erişte bükülür; merkezinde çiğ sertlik kalmaz.')
   warmBase();add('Tavada birleştir',`Sebze ve tofuyu pişir; erişte ve soslarla ${c} dakika kısa çevir. ${season()}`,'Erişte sıcak ve sosla kaplıdır; sebzeler çiğ sertlikte kalmaz.',c)
  }
 }else if(['fishSoup','fishStew','coconutFish','ovenFish','fishMash','fishRootPlate','cheesePan','creamSaute','beefStirFry','steakSandwich','laap'].includes(m)){
  equipment=['Geniş tava','Spatula','Mutfak termometresi']
  if(['fishSoup','fishStew','coconutFish'].includes(m)){
   warmBase();add('Sebzeli tabanı yumuşat',`Sebze, ölçülü sıvı ve baharatları ekle; kök sebzeleri önce tamamen yumuşat. ${season()}`,'Kök sebzelere çatal rahat girer; sıvı hafif kaynar.',exists('v')?15:undefined)
   add('Balığı nazikçe pişir',`Balığı ekle; karıştırıp dağıtmadan, hafif kaynamada yaklaşık ${c} dakika pişir.` ,fishCheck,c,'Krema veya hindistan cevizi sütü varsa sert kaynatma; pişmeyi en kalın parçadan kontrol et.')
  }else if(m==='ovenFish'){
   equipment=['Fırın kabı','Fırın eldiveni','Mutfak termometresi']
   add('Kabı hazırla',`Fırını 190–200 °C alt-üst ayarda ısıt; balığı aromatik, sebze, yağ ve sosla kaba yerleştir. ${season()}`,'Balık tek, aşırı kalın olmayan tabakada durur.')
   add('Fırında pişir',`Ön hazırlıktaki paketleme notuna göre yaklaşık ${c} dakika pişir.` ,fishCheck,c)
  }else if(m==='fishMash'){
   add('Balık ve patatesi pişir',`Patatesi ayrı suda tamamen yumuşat. Balığı hafif kaynayan suda yaklaşık ${c} dakika pişir ve kılçık kontrolü yap.` ,fishCheck,c)
   add('Sütlü sosu yap',`Soğanı tereyağında yumuşat; unu 1 dakika çevir. Sütü azar azar çırparak ekle, 5 dakika pişir.`,'Un kokusu kalmaz; sos topaksızdır.',5)
  }else if(m==='fishRootPlate'){
   add('Yan bileşeni haşla',`Ön hazırlıktaki kök veya pişirmelik meyveyi tamamen yumuşayana kadar haşlayıp sıcak tut: ${list('g')}.`,'Kök veya meyve çatal altında kolayca ezilir.')
   add('Balığı pişir',`Balığı ve aromatikleri orta ateşte, ön hazırlıktaki tuzdan arındırma işlemini tamamladıktan sonra yaklaşık ${c} dakika pişir.` ,fishCheck,c)
  }else if(m==='cheesePan'){
   add('Tavayı ısıt',`Peynir dilimlerini kurula; orta ateşte tavayı hafifçe yağla.`,'Tava sıcak ama duman çıkarmıyordur.')
   add('İki yüzü pişir',`Peyniri yaklaşık ${c} dakika, iki yüzünü çevirerek pişir.`,'Peynir altın rengi yüzey oluşturur; içi ısınır.',c)
  }else if(m==='steakSandwich'){
   add('Eti pişir',`Çok ince fileto dilimlerini hafif yağlı sıcak tavada küçük partilerle pişir; toplam yaklaşık ${c} dakika ayır.`,beefCheck,c)
   add('Üstünü tamamla',`Peyniri sıcak etin üzerinde erit. Yumurtaların sarısını ve beyazını ayrı tavada tamamen pişir.`,eggCheck)
   add('Sandviçi birleştir',`Ekmeği hafifçe ısıt; mayonez, çiğ marul ve domatesi, pişmiş eti, peyniri ve yumurtayı yerleştir.`,'Ekmek dağılmadan kapanır; et ve yumurta tamamen pişmiştir.')
  }else if(m==='laap'){
   add('Kıymayı tamamen pişir',`Tavuk kıymayı az yağla orta ateşte parçalara ayırarak ${c} dakika pişir.` ,poultryCheck,c)
   add('Ilıt ve sosla',`Kıymayı el yakmayacak sıcaklığa indir; pişmiş kavrulmuş pirinç, baharat, sos ve yeşillikleri hazırla.`,'Kavrulmuş pirinç ince dövülmüştür; kıyma tamamen pişmiştir.')
  }else{
   add('Eti küçük partilerle pişir',`Yağın bir bölümünü kızdırıp ince et parçalarına renk ver; tavayı doldurmadan partilerle pişirip ayrı kaba al.` ,safe,undefined,'Hızlı pişmeye uygun et kullan; sert yahni eti bu kısa yöntemle yumuşamaz.')
   warmBase();add('Sosla birleştir',`Sebze, sıvı ve sos malzemelerini tavada ${c} dakika pişir; eti son bölümde geri ekle. ${season()}`,safe||'Sos pişmiştir; bütün bileşenler sıcaktır.',c,'Ekşi krema varsa ateşi kısarak ekle ve sert kaynatma.')
  }
 }else if(['mash','grainMash','tomatoPorridge','rootPudding','potatoBarley','starchGel','couscousGreens'].includes(m)){
  if(m==='rootPudding')category='Tatlı'
  equipment=['Kalın tabanlı tencere','Çırpıcı','Ezici veya kaşık']
  if(m==='mash'||m==='rootPudding'){
   add('Kökü tamamen haşla',`${list('g')} malzemesini su içinde yaklaşık ${m==='rootPudding'?35:c} dakika, tüm parçalar kolay ezilene kadar haşla.`,'Kökün merkezinde çiğ sertlik kalmaz; çiğ tadına bakma.',m==='rootPudding'?35:c)
   add('Süz ve ez',`Suyu süz; kökü ezerken tarifteki yağ ve sütlü malzemeyi azar azar ekle.`,'Püre çok sulu değildir; uzun süre çırpılıp yapışkanlaşmamıştır.')
   if(m==='rootPudding')add('Tatlı kıvamını pişir',`Şekerli hindistan cevizi sütüyle ${c} dakika kısık ateşte karıştır.`,'Kök püresi sıvıyı çeker; dibi yanmaz.',c)
  }else if(m==='potatoBarley'){
   add('Arpa ve patatesi pişir',`Yıkanmış arpa, patates ve ölçülü suyu hafif kaynamada yaklaşık ${c} dakika pişir.`,'Arpa sert değildir; patates tamamen yumuşar.',c)
   add('Kıvamını birleştir',`Fazla su varsa ayır; taneleri koruyarak kabaca ez, soğanı ayrı yağda yumuşat.`,'Karışım kaşıkla alınabilen koyu kıvamdadır.')
  }else if(m==='couscousGreens'){
   add('Kuskusu şişir',`Instant irmik kuskusuna ambalajındaki oranda sıcak su ekleyip kapalı beklet.`,'Taneler yumuşar; dipte bol su kalmaz.',c)
   warmBase();add('Yeşilliği pişir',`Yıkanmış yeşilliği soğanlı tabanda tamamen soldur; kuskusu çatalla havalandır.`,'Yapraklar çiğ sertlikte değildir; taneler topak kalmaz.')
  }else if(m==='starchGel'){
   add('Nişastayı aç',`Nişastayı ölçülü suyun küçük, soğuk bölümüyle topaksız aç; kalan suyu kaynat.`,'Nişasta soğuk suda kuru topak bırakmaz.')
   add('Kıvamı oluştur',`Ürün talimatını esas alarak sıcak suyu aşamalı ekle; yaklaşık ${c} dakika kuvvetle karıştır.`,'Karışım saydamlaşıp yapışkan jel olur; çiğ kuru nişasta kalmaz.',c)
  }else{
   if(m==='tomatoPorridge'){warmBase();add('Domatesi pişir',`Domates ve salçayı birkaç dakika suyunu çektirerek pişir.`,'Domatesin çiğ kokusu azalır.')}
   add('Sıvıyı hazırla',`Ölçülü sıvıyı ısıt. ${season()}Ön hazırlıkta haşlanan sebzeler varsa suyuyla birlikte kullan.`,'Sıvı hafif kaynamaya başlar; tencere taşma payıyla seçilmiştir.')
   add('Unu aşamalı pişir',`${list('g')} malzemesini azar azar serpip çırp; kısık ateşte ${c} dakika veya ambalajdaki süre kadar karıştır.`,'Çiğ un tadı ve kuru topak kalmaz; lapa kaşık izini tutar.',c,'Çok koyulaşırsa az sıcak su ekle; mısır nişastasıyla mısır unu/irmiği aynı değildir.')
  }
 }else if(['potatoPancake','rosti','potatoCakes','potatoDumplings','spatzle','meatballs','meatballStew','chipsOmelette','shreddedPancake','riceBowl'].includes(m)){
  equipment=['Geniş kase','Yapışmaz tava','Spatula']
  if(['meatballs','meatballStew'].includes(m)){
   add('Köfteleri hazırla',`Kıyma, bağlayıcı, aromatik ve baharatları yoğur; küçük ve eşit köfteler yap. ${season()}`,'Köfte dağılmadan şeklini korur; çiğ harcın tadına bakma.')
   add('Köfteleri pişir',`Orta ateşte az yağla köftelerin tüm yüzlerini yaklaşık ${c} dakika pişir.${m==='meatballStew'?' Domatesli sıvıyı ekleyip son bölümde hafif kaynat.':''}`,minceCheck,c)
  }else if(m==='potatoDumplings'||m==='spatzle'){
   equipment=['Tencere','Kase','Delikli kaşık']
   add('Hamuru karıştır',`Ön hazırlıktaki hamuru karıştır; koyu, kaşıktan ağır ayrılan kıvamı koru. ${season()}`,'Hamurda kuru un topağı kalmaz.')
   add('Küçük parçaları haşla',`Hamuru küçük parçalarla kaynayan tuzlu suya bırak; yüzeye çıktıktan sonra yaklaşık ${c} dakika daha hafif pişir.`,'Bir parçayı kesince içinde çiğ un kalmaz.',c,'Parçaları küçük tut; büyük parçanın merkezi daha geç pişer.')
   add('Peynirle birleştir',`Süzülmüş sıcak hamur parçalarını ön hazırlıktaki peynirli karışımla birleştir.`,'Peynir ısınır ve eşit dağılır.')
  }else if(m==='chipsOmelette'){
   add('Patatesi önce pişir',`Yağın bir bölümüyle çubuk patatesleri 200 °C fırında yaklaşık 25 dakika pişir.`,'Patatesin merkezi çatal altında ezilir.',25)
   add('Yumurtayla birleştir',`Pişmiş patatesi hafif yağlı tavaya al; çırpılmış yumurtayı döküp orta-kısık ateşte ${c} dakika çevirerek pişir.` ,eggCheck,c)
  }else if(m==='shreddedPancake'){
   category='Tatlı'
   add('Köpüğü hamura kat',`Yumurta sarılı hamura çırpılmış akları spatulayla alttan üste katla; köpüğü söndürme.`,'Karışım havalıdır; kuru un kalmaz.')
   add('Kalın pankeki pişir',`Yağlı geniş tavada orta-kısık ateşte yaklaşık ${c} dakika, iki yüzünü kontrollü çevirerek pişir.` ,eggCheck,c)
  }else{
   add('Harcı şekillendir',m==='potatoCakes'?`Haşlanmış kuru püreyi soğutup peynirle küçük yassı köfteler yap.`:m==='rosti'?`Soğuk ön haşlanmış patatesi iri rendele; tuz ve karabiberle birleştir.`:`Suyu sıkılmış patates, soğan, yumurta ve unu birleştir. ${season()}`,'Harç çok sulu değildir; el veya kaşıkla şekil alır.')
   add('İki yüzü pişir',`Orta-kısık ateşte yağlı tavada yassı parçaları iki yüzünü çevirerek yaklaşık ${c} dakika pişir.`,'Dışı altın rengi, merkezi tamamen pişmiş ve sıcak olmalıdır.',c,'Kalın harcı yüksek ateşte yakma; ilk parçanın içini keserek kontrol et.')
  }
 }else if(['stuffedBake','stuffedPan','puffPastry','dumplings','steamedDumplings','cornCakes','wrap','toast','steakSandwich','doubles','meatPie'].includes(m)){
  category='Hamur işi';equipment=['Kase','Merdane','Tava veya fırın tepsisi']
  if(m==='wrap'||m==='toast'){
   add('İçi hazırla',m==='wrap'?`Tam pişmiş fasulyeyi az yağla ısıtıp ez; peynir ve kremayı hazır tut.`:`Hazır kaya reçelini ve ince tereyağı dilimlerini ayır.`,'İç malzemeler yenmeye hazırdır.')
   add('Ekmeği ısıt',m==='toast'?`Ekmek dilimlerini kuru tavada iki yüzü kıtırlaşana kadar kızart.`:`Tortillaları kuru tavada yumuşayana kadar ısıt; kurutup sertleştirme.`,'Ekmek sıcaktır; yanmış siyah yüzey oluşmaz.',c)
  }else if(m==='cornCakes'){
   add('Mısır hamurunu yap',`Ürüne uygun sıcaklıktaki suyu ön pişmiş mısır ununa azar azar ekle; yumuşak hamur yap. ${season()}`,'Hamur çatlamadan yassılaşır; çok cıvık değildir.')
   add('Doldur ve yassılaştır',`Küçük hamurları az miktarda ön hazırlıktaki harçla doldur veya sade yassı ekmek yap.`,'Kenarlar kapanır; hamur ince ve eşit kalınlıktadır.')
   add('Tavada pişir',`Az yağlı orta-kısık tavada iki tarafını çevirerek yaklaşık ${c} dakika pişir.`,'Ortada çiğ hamur kalmaz; yüzey hafif kızarır.',c)
  }else if(m==='doubles'){
   add('Hamuru mayalandır',`Hamur malzemelerini yoğur; ılık yerde yaklaşık 45 dakika hacim alana kadar dinlendir.`,'Hamur görünür biçimde kabarır.',45)
   warmBase();add('Nohudu sosla',`Haşlanmış nohudu baharat ve ölçülü sıvıyla 15 dakika pişir; hafifçe ez.`,'Harcın suyu akmaz; nohut tamamen yumuşaktır.',15)
   add('İnce ekmekleri pişir',`Küçük, ince hamurları 170 °C civarı yağda partilerle kızartıp yağını süzdür.`,'Dışı hafif renkli, içi pişmiş ve yumuşaktır.',c,'Tencereyi yarıdan fazla yağla doldurma; suyu sıcak yağa dökme.')
  }else{
   if(m==='puffPastry'||m==='meatPie')add('Hazır hamuru aç',`Milföyü ambalajdaki kadar çözdür; soğuk ve katları korunmuş hâlde çalış.`,'Hamur esnektir ama eriyip yağ salmaz.')
   else{
    add('Hamuru yoğur',`Kuru hamur malzemelerine sıvıyı aşamalı ekle; ön hazırlıkta belirtilen yumuşak hamuru yoğur. ${season()}`,'Kuru un kalmaz; hamur açılırken ufalanmaz.')
    add('Hamuru dinlendir',`Hamuru kapalı kapta 20 dakika dinlendir; iç harcın ön hazırlığını tamamla.`,'Hamur daha rahat açılır; önceden pişirilen harç ılımıştır.',20)
   }
   add('Harcı yerleştir',`Hamuru eşit küçük parçalara aç; ön hazırlıktaki harçla az doldurup kenarları sıkıca kapat.`,'Harcın suyu akmaz; kenarlarda açık delik kalmaz.','dumplings'===m?undefined:undefined,'Buuz dışındaki kapalı hamurlarda haşlama suyunun içeri girmemesi için kenarı iyi bastır.')
   if(m==='dumplings')add('Haşla',`Kaynar suya küçük partilerle bırak; yüzeye çıktıktan sonra yaklaşık ${c} dakika daha hafif pişir.`,'Bir parçayı kesince çiğ hamur görünmez; iç harç tamamen sıcaktır.',c)
   else if(m==='steamedDumplings'){
    equipment=['Buhar sepeti','Kapaklı tencere','Kase']
    add('Buharda pişir',`Su hamurlara değmeden, kapak kapalı yaklaşık ${c} dakika buharda pişir.` ,minceCheck,c,'Su azalırsa kenardan sıcak su ekle; sepeti taşırma.')
   }else if(m==='stuffedPan')add('Tavada pişir',`Az yağlı orta-kısık tavada her yüzünü kontrol ederek toplam yaklaşık ${c} dakika pişir.`,'Hamurun içi tamamen pişer; iki yüzde kızarmış benekler görülür.',c)
   else add('Fırında pişir',`Önceden ısıtılmış 200 °C alt-üst fırında yaklaşık ${c} dakika pişir.` ,exists('h')&&/yumurta|kıyma/i.test(list('h'))?casseroleCheck:'Üst ve alt hamur pişer; katlar veya kenarlar altın rengi olur.',c)
  }
 }else if(m==='beanMash'){
  equipment=['Tencere','Kaşık','Ezici']
  add('Baklayı ısıt',`Tamamen haşlanmış ${list('b')} ile ölçülü suyu hafif ateşte yaklaşık ${c} dakika ısıt.`,'Tüm taneler kolayca ezilir.',c)
  add('Kısmen ez',`Baklanın bir bölümünü ez; yağ, sarımsak, limon ve baharatları karıştır. ${season()}`,'Ezilmiş taban ve bütün yumuşak taneler birlikte durur.')
 }else if(m==='yeastFlatbread'){
  category='Hamur işi';equipment=['Kase','Kapaklı yapışmaz tava','Spatula']
  add('Mayalandır',`Ilık sıvıyla hazırlanmış hamuru kapalı olarak yaklaşık 45 dakika dinlendir.`,'Hamur belirgin biçimde kabarır.',45)
  add('Tavada pişir',`Hafif yağlı orta-kısık tavaya küçük porsiyonlar koy; kapak altında iki yüzünü toplam yaklaşık ${c} dakika pişir.`,'Bir ekmeği kesince merkezinde çiğ hamur kalmaz.',c)
 }else if(m==='falafel'){
  equipment=['Rondo','Derin tencere','Yağ termometresi']
  add('Harcı çek',`Islatılmış ama haşlanmamış nohudu çok iyi süz; soğan, sarımsak, maydanoz ve baharatla ince taneli çek. Unu karıştır.`,'Püre gibi akmaz; sıkınca bir arada durur.')
  add('Şekillendir',`Küçük toplar yap; harç yumuşaksa buzdolabında 15 dakika dinlendir.`,'Toplar ele alınınca dağılmaz.',15)
  add('Kızart',`Yağı yaklaşık 170 °C'ye getir; tencereyi yarıdan fazla doldurmadan topları küçük partilerle ${c} dakika pişir.`,'Dışı kızarır; ilk topu kesince merkezi tamamen pişmiş ve sıcak olmalıdır.',c,'Islak gereci veya suyu sıcak yağa sokma; topları küçük tut.')
 }else if(['chickenOven','slowRoast','leafCoconutBake','yogurtBake','pastaBake','shepherdPie','cornPie','rootCasserole','steamedFishCustard','cornBread','coconutBuns','noBake','pavlova','waffle','batterFritters','yeastFritters','plantainFry','poutine','pastaCream','stuffedLeaves','yogurtSoup'].includes(m)){
  equipment=['Fırın kabı veya tencere','Kase','Fırın eldiveni']
  if(m==='chickenOven'||m==='slowRoast'){
   add('Fırını ve kabı hazırla',`Fırını ${m==='slowRoast'?160:190} °C alt-üst ayarda ısıt; ön hazırlıktaki et, sebze ve sosu uygun kaba al. ${season()}`,'Kapta taşma payı vardır; malzemeler aşırı kalın yığılmamıştır.')
   add('Yavaşça pişir',`Ön hazırlıktaki kapak/paket notuna uyarak yaklaşık ${c} dakika pişir; gerektiğinde az sıcak su ekle.` ,m==='chickenOven'?poultryCheck:'Et çatal altında kolay ayrılır; '+beefCheck,c)
  }else if(m==='noBake'){
   category='Tatlı';equipment=['Kase','Spatula','Buzdolabı']
   add('Katları hazırla',`Yenmeye hazır gofret yapraklarını ayır; kremayı sürülebilir kıvama getir.`,'Çiğ yumurta veya çiğ un kullanılmaz.')
   add('Birleştir',`Gofretleri kremayla ince katmanlar hâlinde üst üste koy; hafifçe bastır.`,'Katmanlar kaymadan bir arada durur.')
   add('Soğut',`Çikolatayı düşük ısıda eritip kenarlara sür; buzdolabında en az 2 saat beklet.`,'Krema toparlanır; pasta dağılmadan dilimlenir.',120)
  }else if(m==='pavlova'){
   category='Tatlı';equipment=['Mikser','Yağsız kase','Fırın tepsisi']
   add('Merengi çırp',`Yumurta akını köpürt; şekeri azar azar ekleyip parlak, sert tepe oluşana kadar çırp. Nişasta ve sirkeyi nazikçe kat.`,'Parmak arasında şeker tanesi çok az hissedilir; köpük akmaz.')
   add('Düşük ısıda pişir',`Fırın kâğıdında yuva biçimi ver; 100–110 °C'de yaklaşık ${c} dakika pişir.`,'Dış kabuk kuru ve tabandan ayrılabilir durumdadır.',c)
   add('Fırında soğut',`Fırını kapat; kapağı aralık bırakıp en az 60 dakika soğut.`,'Sıcak kabuk krema eklenince eriyecek kadar sıcak değildir.',60)
  }else if(['batterFritters','yeastFritters','plantainFry'].includes(m)){
   category=m==='plantainFry'?'Hafif':'Tatlı';equipment=['Derin ağır tencere','Delikli kaşık','Yağ termometresi']
   if(m==='yeastFritters')add('Mayalandır',`Hazırladığın hamuru kapalı, ılık yerde 45–60 dakika hacim alana kadar beklet.`,'Hamur gözle görünür şekilde kabarıp küçük kabarcıklar oluşturur.',45)
   else if(m==='batterFritters')add('Hamuru birleştir',`Kuru ve ıslak malzemeleri sadece kuru un kaybolana kadar karıştır; kaşıkla alınan koyu kıvamı koru.`,'Hamurda kuru un kalmaz; su gibi akmaz.')
   else add('Plantaini kurula',`Olgun plantaini lokmalara ayır; yüzeyindeki fazla nemi kâğıtla al.`,'Meyve dilimlerinin üzerinde su damlası kalmaz.')
   add('Yağı kontrollü ısıt',`Yağı yaklaşık 170 °C'ye getir; tencereyi yarıdan fazla doldurma.`,'Yağ duman çıkarmaz; ölçüm termometreyle kontrol edilir.',undefined,'Islak gereç veya suyu sıcak yağa sokma.')
   add('Küçük partilerle kızart',`Küçük parçaları yağa bırakıp yaklaşık ${c} dakika çevirerek pişir; yağını süzdür.`,'İlk parçayı kesince içi çiğ hamur değildir; yüzey altın rengidir.',c)
  }else if(m==='waffle'){
   category='Kahvaltı';equipment=['Waffle makinesi','Kase','Çırpıcı']
   add('Hamuru karıştır',`Kuru ve ıslak karışımları birleştir; fazla çırpmadan karıştır.`,'Kuru un kalmaz; küçük yumuşak topaklar normaldir.')
   add('Makinede pişir',`Önceden ısınmış makineye üreticinin önerdiği miktarda hamur koy; yaklaşık ${c} dakika pişir.`,'Waffle altın rengi ve içi pişmiştir; sürede makine talimatı önceliklidir.',c)
  }else if(m==='pastaCream'){
   add('Makarnayı haşla',`Makarnayı ambalaj süresine göre haşla; süzmeden bir fincan pişme suyu ayır.`,'Makarnanın merkezinde çiğ un çizgisi kalmaz.')
   warmBase();add('Sosu ısıt',`Hazır pişmiş hindi jambonu ve kremayı tabanda ${c} dakika kısık ateşte ısıt.` ,casseroleCheck,c)
  }else if(m==='poutine'){
   add('Patatesi fırınla',`Kurulanmış çubuk patatesleri sıvı yağla ince yağla; 210 °C fırında yaklaşık ${c} dakika pişir.`,'Patatesin içi yumuşar, kenarları kızarır.',c)
   add('Gravy sosu yap',`Tereyağında unu 1–2 dakika çevir; et suyunu çırparak ekle, 5 dakika hafif kaynat.`,'Un kokusu kalmaz; sos topaksız ve kaşığı kaplar.',5)
  }else if(m==='stuffedLeaves'){
   add('İç harcı hazırla',`İnce doğranmış iç malzemeleri yıkanmış pirinç ve baharatla karıştır; yaprakları tuzdan arındır.`,'Harcın içinde iri sert parça kalmaz; yapraklar sarılabilir durumdadır.')
   add('Gevşek sar',`Yaprağa az miktarda harç koyup kenarlarını kapat; pirincin şişmesi için fazla sıkıştırma.`,'Sarmalar kapalı ama taş gibi sıkı değildir.')
   add('Kapak altında pişir',`Tencereye düzenli diz; ölçülü sıvı ve yağı ekle. Üstüne düz tabak koyup kısık ateşte yaklaşık ${c} dakika pişir.`,'Bir sarmayı açınca pirinç merkezinde çiğ sertlik kalmaz.',c)
  }else if(m==='yogurtSoup'){
   equipment=['Tencere','Çırpıcı','Kaşık']
   add('Soğuk tabanı çırp',`Ön hazırlıktaki yoğurtlu karışıma yıkanmış pirinci ekle; orta-kısık ateşte sürekli karıştırarak ısıt.`,'Karışım topaksız kalır; dibine tutmaz.')
   add('Pirinci pişir',`Hafif kaynamada yaklaşık ${c} dakika karıştır; pişmiş bakliyat ve ince yeşillikleri en son ekle.` ,eggCheck+' Pirinç yumuşamıştır.',c)
  }else if(m==='coconutBuns'){
   category='Hamur işi';equipment=['Kase','Fırın kabı','Fırın eldiveni']
   add('Hamuru mayalandır',`Un, maya, hamur şekeri ve ılık suyla yoğurduğun hamuru yağla birleştir; kapalı 60 dakika beklet.`,'Hamur belirgin hacim kazanır.',60)
   add('Şekillendir',`Küçük eşit topları fırın kabına dizip 15 dakika daha dinlendir; sos sütü ve sos şekerini karıştır.`,'Hamur tekrar hafif kabarır.',15)
   add('Sosla pişir',`Sosu hamurların aralarına dök; 180 °C fırında yaklaşık ${c} dakika pişir.`,'Ekmeklerin merkezi çiğ hamur değildir; üstleri kızarır.',c)
  }else if(m==='steamedFishCustard'){
   equipment=['Buhar tenceresi','Isıya dayanıklı küçük kaplar','Çırpıcı']
   add('Karışımı yerleştir',`Yumurta, hindistan cevizi sütü ve sosları çırp; balık parçalarıyla ısıya dayanıklı kaplara paylaştır.`,'Kaplar taşma payıyla doldurulmuştur.')
   add('Buharda pişir',`Su karışıma değmeyecek şekilde kapağı kapat; yaklaşık ${c} dakika buharda pişir.` ,casseroleCheck,c)
  }else if(m==='yogurtBake'){
   add('Eti ve pirinci ön pişir',`Eti aromatiklerle ölçülü suda tamamen yumuşat; pirinci son 15 dakikada ekleyip diri pişir.`,'Et yumuşaktır; pirinç büyük ölçüde pişmiştir.',50)
   add('Yoğurtlu katmanı ekle',`Çırpılmış yoğurt, yumurta ve unu sıcak et suyuyla azar azar ılıt; fırın kabındaki etle birleştir.`,'Yoğurt aniden kesilmez; karışım topaksızdır.')
   add('Fırında tamamla',`190 °C alt-üst fırında yaklaşık ${c} dakika, üstü tutana kadar pişir.` ,casseroleCheck,c)
  }else{
   if(m==='pastaBake')add('Makarnayı ön pişir',`Makarnayı paket süresinden 1–2 dakika kısa haşlayıp süz; sütlü yumurtalı karışımı ayrı çırp.`,'Makarna çok az diri, karışım topaksızdır.')
   else if(['shepherdPie','cornPie'].includes(m))add('Harcı ve örtüyü hazırla',`Kıymalı harcı tamamen pişir; ön hazırlıktaki püre veya mısır örtüsünü ayrı hazırla.` ,minceCheck)
   else if(m==='cornBread')add('Hamuru birleştir',`Ilımış soğan, süt, yumurta, peynir ve mısır ununu karıştır. ${season()}`,'Kuru un kalmaz; sıcak yağ yumurtayı aniden pişirmemiştir.')
   else add('Kabı doldur',`Ön hazırlıkta belirtilen yaprak veya kök karışımını ölçülü sıvı ve diğer malzemelerle fırın kabına yay. ${season()}`,'Karışım eşit kalınlıkta, kapta taşma payıyla durur.')
   add('Fırında pişir',`Ön hazırlıkta belirtilen kapak notuna göre 180–190 °C alt-üst fırında yaklaşık ${c} dakika pişir.` ,casseroleCheck+' Kök veya hamurun merkezinde çiğ sertlik kalmamalı.',c)
   add('Kısa dinlendir',`Fırından alıp 10 dakika dinlendir; sonra porsiyonla.`,'Karışım kesilirken veya kaşıkla alınırken toparlanır.',10)
  }
 }else{
  throw new Error(`Tanımlanmamış pişirme yöntemi: ${m}`)
 }

 const first=makeStep('Ön hazırlık',row.prep,'Ölçüler hazır; yıkanması, ön haşlanması veya mayalanması gereken malzemeler tarif notuna göre ayrılmıştır.')
 const guideSteps=[first,...steps]
 const expert=steps.length>=3?steps:[first,...steps]
 const waterNames=new Set(['Su','Hamur için su','Haşlama suyu'])
 const sources=[{title:`Yemek ve mutfak referansı · ${row.cuisine}`,url:row.referenceUrl??'https://en.wikipedia.org/wiki/'+encodeURIComponent(row.article.replaceAll(' ','_'))}]
 if(safe)sources.push({title:'Güvenli merkez sıcaklıkları · FoodSafety.gov',url:'https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures'})
 return {id:row.id,title:row.title,cuisine:row.cuisine,category,servingNote:row.finish,isTurkish:false,needs:row.ingredients.filter(item=>!waterNames.has(item[0])).map(item=>item[0]),basicIngredients:row.ingredients.filter(item=>waterNames.has(item[0])).map(item=>item[0]),extras:[],minutes:row.minutes,servings:'4 kişilik',baseServings:4,difficulty:['salad','coldSoup','toast','wrap','greens','beanMash'].includes(m)?'Çok kolay':['dumplings','steamedDumplings','doubles','pavlova','stuffedLeaves','stuffedBake','stuffedPan','meatPie','coconutBuns','yogurtBake'].includes(m)?'Orta':'Kolay',ingredientAmounts:Object.fromEntries(row.ingredients.map(([name,quantity,unit])=>[name,{quantity,unit}])),steps:expert.map(step=>step.brief),stepTimers:Object.fromEntries(expert.flatMap((step,index)=>step.minutes?[[index,step.minutes]]:[])),guide:{equipment,prepNote:row.prep,steps:guideSteps},sources}
}
