import type { CookingStep, RecipeGuide } from './types'
const s=(title:string,instruction:string,doneWhen:string,minutes?:number):CookingStep=>({title,instruction,doneWhen,minutes})
export const legacyRecipeGuides:Record<string,RecipeGuide>={
 'strawberry-smoothie':{equipment:['Blender','Ölçü kabı'],steps:[
  s('Çileği hazırla','Çilekleri akan su altında yıka. Yeşil saplarını ayırıp iri olanları ikiye böl.','Üzerinde toprak ve sap kalmaz.'),
  s('Blenderdan geçir','Ölçülü sütü ve çileği blendera koy. Kapağını kapatıp pürüzsüzleşene kadar çalıştır.','İri meyve parçaları görünmez.'),
  s('Servis et','İstersen az bal veya birkaç buz ekleyip tekrar kısa çalıştır. Bardağa döküp hemen iç.','Karışım bardaktan kolayca içilebilecek kıvamdadır.'),
 ]},
 'spinach-toast':{equipment:['Tava','Spatula'],steps:[
  s('Ekmeği kızart','Ekmeği kuru tavada orta ateşte iki yüzü hafifçe renklenene kadar ısıt.','Yüzeyi kıtır olur; siyah yanık noktalar oluşmaz.'),
  s('Ispanağı soldur','Ispanağı iyice yıkayıp süz. Yağda ince sarımsağı 30 saniye çevir, ıspanağı ekleyip 2–3 dakika karıştır.','Yapraklar hacmini kaybeder, tavada fazla su kalmaz.',3),
  s('Birleştir','Ispanağı kızarmış ekmeklerin üzerine paylaştır. Sıcakken servis et.','Ekmek tabakta uzun süre bekleyip yumuşamamıştır.'),
 ]},
 'strawberry-toast':{equipment:['Bıçak','Tava veya ekmek kızartıcı'],steps:[
  s('Ekmeği hazırla','Ekmeği hafifçe kızart; çok sertleşmeden tabağa al.','İki yüzü hafif altın rengi olur.'),
  s('Sürülebilir tabanı ekle','Varsa labneyi bir kaşıkla ekmeğe ince tabaka hâlinde yay.','Yüzey dengeli biçimde kaplanır.'),
  s('Meyveyi yerleştir','Yıkanıp sapı alınmış çileği dilimle. Ekmeğe diz; istersen az bal gezdir.','Çilek dilimleri tek lokmada yenebilecek büyüklüktedir.'),
 ]},
 'mercimek-corbasi':{equipment:['Tencere','Süzgeç','El blenderı'],steps:[
  s('Sebzeleri yumuşat','Soğan ve havucu küçük doğra. Yağla orta ateşte 5 dakika karıştır; soğanı yakma.','Soğan yarı saydam, havuç hafif yumuşak olur.',5),
  s('Mercimeği pişir','Mercimeği yıkayıp sebzelere ekle. Ölçülü sıcak suyu koy; kaynayınca kıs. Arada karıştırarak yaklaşık 25 dakika pişir.','Mercimek taneleri parçalanır, havuç çatal altında ezilir.',25),
  s('Pürüzsüzleştir','Ocağı kapat. Sıçratmamak için blender başını sıvının içinde tutarak çek. Tuzunu ekle; gerekirse sıcak suyla aç.','İri sebze parçası kalmaz; çorba rahatça akar.'),
 ]},
 menemen:{equipment:['Tava','Spatula'],steps:[
  s('Biberi hazırla','Biberin sap ve çekirdeklerini çıkarıp ince doğra. Yağla orta ateşte 3–4 dakika çevir.','Biber bükülür, çiğ sertliğini kaybeder.',4),
  s('Domatesi pişir','Domatesi küçük doğrayıp tavaya koy. Orta-kısık ateşte yaklaşık 8 dakika, arada karıştırarak pişir.','Domates ezilir; kenarlarda bol su birikmez.',8),
  s('Yumurtayı ekle','Yumurtaları ayrı kaba kırıp tavaya al. İstersen karıştır; kısık ateşte beyazlar tamamen tutana kadar pişir.','Saydam veya sıvı yumurta beyazı kalmaz.'),
 ]},
 kisir:{equipment:['Kapaklı geniş kase','Çatal','Kesme tahtası'],steps:[
  s('Bulguru şişir','İnce bulgura ölçülü sıcak suyu ekle. Karıştırıp kapağını kapat; 10 dakika beklet. Pilavlık iri bulgur kullanma.','Taneler yumuşar; kabın dibinde su kalmaz.',10),
  s('Sosu yedir','Bulguru çatalla havalandır. Salça, yağ, limon ve tuzu ekleyip her tarafı renklenene kadar karıştır.','Beyaz kalan bulgur veya salça topağı görülmez.'),
  s('Yeşillikleri ekle','Yıkanıp kurulanmış maydanozu ince kıy. Ilımış bulgura karıştır; varsa taze soğan ekle.','Yeşillikler ezilmeden eşit dağılır.'),
 ]},
 'nohut-yemegi':{equipment:['Tencere','Süzgeç'],prepNote:'Süre, haşlanmış nohut içindir. Kuru nohudu bir gece ıslatıp ayrıca yumuşayana kadar haşla; bu bekleme ve haşlama süreye dâhil değil.',steps:[
  s('Nohudu hazırla','Haşlanmış veya konserve nohudu süzüp durula. Kuru nohudu doğrudan bu kısa pişirme adımlarında kullanma.','Nohut parmakla veya çatalla kolay ezilir.'),
  s('Salçalı tabanı yap','İnce soğanı yağda orta ateşte yumuşat. Salçayı ekleyip 1 dakika karıştır.','Soğan yumuşar; salçanın çiğ kokusu azalır.'),
  s('Birlikte pişir','Nohut, ölçülü sıcak su ve tuzu ekle. Kaynayınca kıs; kapağı aralık bırakarak 25 dakika pişir.','Sos hafif koyulaşır; nohutlar hâlâ yumuşaktır.',25),
 ]},
 mucver:{equipment:['Rende','Süzgeç','Kase','Yapışmaz tava'],steps:[
  s('Kabağın suyunu çıkar','Kabağı rendele; temiz ellerinle veya temiz bezle avuç avuç sık.','Sıkınca bol su akmaz; rendeler nemli ama sulu değildir.'),
  s('Harcı karıştır','Yumurta, un ve tuzu kabakla karıştır. Varsa ince dereotu ve ufalanmış beyaz peynir ekle.','Kaşıkla alınabilen, tavaya su salmayan harç oluşur.'),
  s('Küçük parçalar pişir','Yağlanmış tavaya birer kaşık harç koyup hafifçe yay. Orta ateşte her yüzü 3–4 dakika pişir.','Ortası ıslak hamur gibi kalmaz; iki yüzü altın rengi olur.',8),
 ]},
 cilbir:{equipment:['Küçük tencere','Küçük kase','Delikli kaşık','Tava'],steps:[
  s('Yoğurdu hazırla','Yoğurdu pürüzsüzce karıştır. İstersen ezilmiş sarımsak ekle; servis tabaklarına yay.','Yoğurt tek kıvama gelir.'),
  s('Yumurtayı poşe et','Suya sirkeyi ekle; küçük kabarcıklar çıkacak kadar ısıt. Yumurtayı kaseden suya yavaşça kaydır; 3–4 dakika pişir.','Beyazı tamamen tutar; su sert biçimde fokurdamaz.',4),
  s('Tabağı tamamla','Yumurtayı delikli kaşıkla alıp suyunu süzdür. Yoğurda koy. Eritilmiş tereyağına pul biber ekleyip üzerinde gezdir.','Tabakta yumurtadan fazla su birikmez.'),
 ]},
 'bulgur-pilavi':{equipment:['Kapaklı tencere','Kaşık'],steps:[
  s('Domatesli tabanı yap','Soğanı ince doğrayıp yağda yumuşat. Rendelenmiş domatesi ekle; birkaç dakika suyunu biraz çektir.','Soğan sert değildir; domates çiğ görünmez.'),
  s('Bulguru ekle','Pilavlık bulguru tencereye koy. Orta ateşte 1–2 dakika, dibe yapıştırmadan karıştır.','Bulgur domatesli karışımla kaplanır.'),
  s('Pişir ve dinlendir','Ölçülü sıcak su ve tuzu ekle. Kaynayınca kapağı kapatıp kısık ateşte 12–15 dakika pişir; kapalı hâlde 10 dakika dinlendir.','Dipte su kalmaz; tane dişe sert gelmez.',12),
 ]},
 cacik:{equipment:['Kase','Rende veya bıçak'],steps:[
  s('Salatalığı hazırla','Salatalığı yıka; küçük küplerle doğra veya rendele. İstersen kabuğunu soy.','Lokmaya gelen büyük, sert parça kalmaz.'),
  s('Yoğurdu aç','Yoğurdu karıştır; ölçülü soğuk suyu azar azar ekle. Koyu seviyorsan suyun tamamını kullanma.','Yoğurt topaksız, istediğin akışkanlıktadır.'),
  s('Karıştır ve soğuk sun','Salatalığı ve tuzu yoğurda ekle. İstersen nane, ezilmiş sarımsak ve az zeytinyağı kat.','Salatalık karışıma eşit dağılır.'),
 ]},
 gozleme:{equipment:['Tava','Kase','Spatula'],steps:[
  s('İçi hazırla','Ispanağı iyice yıkayıp süz ve doğra. Az yağda soldur; ılıtıp ufalanmış peynirle karıştır.','Harcın içinde bol su kalmaz.'),
  s('Yufkayı kapat','Yufkanın ortasına ince tabaka harç koy. Kenarları ortada üst üste gelecek şekilde katla.','Harcı dışarıda bırakmayan düz bir paket oluşur.'),
  s('Tavada kızart','Orta-kısık ateşte kuru tavaya koy. Her yüzünü yaklaşık 2–3 dakika pişir; spatulayla çevir.','Yufkada kahverengi benekler oluşur; iç harç ısınır.',5),
 ]},
 'kiymali-borek':{equipment:['Tava','Fırın tepsisi','Fırça'],prepNote:'Fırını önceden 190 °C alt-üst ayarda ısıt. Pişirme süresi fırına göre değişir.',steps:[
  s('İç harcı pişir','İnce soğanı biraz yağda yumuşat. Kıymayı ekleyip spatulayla parçalayarak tamamen pişir; tuzunu koy.','Kıyma çiğ görünmez; tavada su birikmez.'),
  s('Yufkaları yerleştir','Kalan yağla tepsiyi ve yufka aralarını ince yağla. Yufkaları yerleştirirken ılımış kıymalı harcı katlara dağıt.','Harcın tamamı tek noktada kalmaz.'),
  s('Fırında pişir','Varsa yumurta sarısı sür. 190 °C fırında yaklaşık 30 dakika pişir; gerekirse birkaç dakika uzat.','Üst ve alt katlar kızarır; ortadaki yufka çiğ kalmaz.',30),
 ]},
 'kuru-fasulye':{equipment:['Tencere','Süzgeç'],prepNote:'Haşlanmış veya konserve fasulyeyle başla. Kuru fasulyenin ıslatma ve ön haşlama süresi toplam süreye dâhil değil.',steps:[
  s('Fasulyeyi hazırla','Haşlanmış fasulyeyi süz; konserve kullanıyorsan durula. Sert kuru fasulyeyi önce uygun şekilde tamamen haşla.','Taneler kolayca ezilir.'),
  s('Soğan ve salçayı pişir','İnce soğanı yağla orta ateşte yumuşat. Salçayı ekleyip yaklaşık 1 dakika karıştır.','Salça koyulaşır, yanıp kararmamıştır.'),
  s('Kısık ateşte birleştir','Fasulye, ölçülü sıcak su ve tuzu ekle. Kısık ateşte 25–30 dakika, arada nazikçe karıştırarak pişir.','Fasulyeler yumuşaktır; sos hafifçe kıvamlanır.',30),
 ]},
 'islim-kebabi':{equipment:['Tava','Fırın kabı','Kürdan'],prepNote:'Fırını 190 °C alt-üst ayarda ısıt. Köfteyi çiğ kıymadan yoğur; önceden kavrulmuş kıymayı köfte yapmaya çalışma.',steps:[
  s('Patlıcanı yumuşat','Patlıcanları uzun, yaklaşık 5 mm şeritlerle kes. Yağla ince yağlanmış tavada iki yüzünü yumuşat.','Şeritler kırılmadan bükülür.'),
  s('Köfteyi hazırla','Çiğ kıymayı rendelenmiş soğan ve tuzla yoğurup küçük köfteler yap. Tavada iki yüzünü pişir.','Köfte tek parça durur; dışı renk alır.'),
  s('Sar ve fırınla','İkişer patlıcan şeridini çapraz koyup köfteyi sar. Domates ekle; salçayı ölçülü suyla açıp kaba dök. 190 °C’de yaklaşık 25 dakika pişir.','Sos kaynar, patlıcan yumuşar; köftenin merkezi tamamen pişmiştir.',25),
 ]},
 'cig-kofte':{equipment:['Geniş kase veya tepsi','Kaşık'],steps:[
  s('Bulguru nemlendir','İnce bulguru ölçülü sıcak suyla karıştırıp 10 dakika beklet. İri pilavlık bulgur kullanma.','Bulgur dişe sert gelmez; dipte su birikmez.',10),
  s('Salçayla yoğur','Salça, isot, yağ ve tuzu ekle. Temiz ellerle 10–15 dakika yoğur; çok kuruysa birer kaşık su ekle.','Sıktığında dağılmayan bir harç oluşur.',15),
  s('Şekil ver','Limon suyunu ve varsa ince maydanozu ekle. Küçük parçaları avucunda sıkarak şekillendir.','Parçalar parmak izini tutar; ufalanmaz.'),
 ]},
}

// Additional required ingredients complete the older short ingredient lists.
export const legacyRequiredIngredients:Record<string,[string,number,string][]>={
 'spinach-toast':[['Zeytinyağı',1,'tatlı kaşığı'],['Sarımsak',1,'diş']],
 'mercimek-corbasi':[['Zeytinyağı',2,'yemek kaşığı'],['Tuz',0.5,'çay kaşığı'],['Su',1000,'ml']],
 menemen:[['Zeytinyağı',1,'yemek kaşığı'],['Tuz',0.25,'çay kaşığı']],
 kisir:[['Zeytinyağı',3,'yemek kaşığı'],['Limon',1,'adet'],['Tuz',0.5,'çay kaşığı'],['Su',300,'ml']],
 'nohut-yemegi':[['Zeytinyağı',2,'yemek kaşığı'],['Tuz',0.5,'çay kaşığı'],['Su',600,'ml']],
 mucver:[['Ayçiçek yağı',2,'yemek kaşığı'],['Tuz',0.25,'çay kaşığı']],
 cilbir:[['Sirke',1,'yemek kaşığı'],['Tereyağı',20,'g'],['Pul biber',0.5,'çay kaşığı'],['Su',1000,'ml']],
 'bulgur-pilavi':[['Zeytinyağı',2,'yemek kaşığı'],['Tuz',0.5,'çay kaşığı'],['Su',600,'ml']],
 cacik:[['Tuz',0.25,'çay kaşığı'],['Su',200,'ml']],
 gozleme:[['Zeytinyağı',1,'yemek kaşığı']],
 'kiymali-borek':[['Zeytinyağı',3,'yemek kaşığı'],['Tuz',0.5,'çay kaşığı']],
 'kuru-fasulye':[['Zeytinyağı',2,'yemek kaşığı'],['Tuz',0.5,'çay kaşığı'],['Su',600,'ml']],
 'islim-kebabi':[['Soğan',1,'adet'],['Domates salçası',1,'yemek kaşığı'],['Zeytinyağı',3,'yemek kaşığı'],['Tuz',0.5,'çay kaşığı'],['Su',300,'ml']],
 'cig-kofte':[['Zeytinyağı',3,'yemek kaşığı'],['Limon',1,'adet'],['Tuz',0.5,'çay kaşığı'],['Su',350,'ml']],
}
