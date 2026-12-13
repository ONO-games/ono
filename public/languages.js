// ONO interface copy. Each row follows the language order below.
// Locale changes only affect the presentation layer. Keep wire values in English.
const I18n=(()=>{
 const names={en:'English',vi:'Tiếng Việt','zh-Hans':'简体中文','zh-Hant':'繁體中文',ko:'한국어',hi:'हिन्दी',id:'Bahasa Indonesia',fil:'Filipino / Tagalog',ja:'日本語',es:'Español',fr:'Français',ar:'العربية',de:'Deutsch'}
 const codes=Object.keys(names)
 const quick={
  'Tiếng Việt':['Chúc may mắn!','Hay lắm!','Suýt nữa!','Xin lỗi!','Thêm ván nữa nhé?','Chơi hay lắm!'],
  简体中文:['祝你好运！','好牌！','好险！','对不起！','再来一局？','打得好！'],
  繁體中文:['祝你好運！','好牌！','好險！','對不起！','再來一局？','打得好！'],
  한국어:['행운을 빌어요!','멋진 수예요!','아슬아슬했어요!','미안해요!','한 판 더?','잘했어요!'],
  'Bahasa Indonesia':['Semoga berhasil!','Langkah bagus!','Hampir saja!','Maaf!','Main lagi?','Mainnya bagus!'],
  'Filipino / Tagalog':['Suwertehin ka sana!','Galing ng tira!','Muntik na!','Pasensya na!','Isa pa?','Ang galing mo!'],
  日本語:['頑張って！','ナイス！','危なかった！','ごめんね！','もう一回？','お見事！'],
  العربية:['بالتوفيق!','حركة رائعة!','كان ذلك وشيكًا!','آسف!','جولة أخرى؟','أحسنت اللعب!'],
  Deutsch:['Viel Glück!','Toller Zug!','Das war knapp!','Tut mir leid!','Noch eine Runde?','Gut gespielt!']
 }
 const catalog=`
Collecting hands|Thu bài|收集手牌|收集手牌|카드 모으기|पत्ते इकट्ठे हो रहे हैं|Mengumpulkan kartu|Kinokolekta ang baraha|手札を回収中|Recogiendo cartas|Ramassage des cartes|جمع الأوراق|Karten einsammeln
Mixing cards|Trộn bài|洗牌中|洗牌中|카드 섞기|पत्ते फेंट रहे हैं|Mengocok kartu|Binabalasa ang baraha|シャッフル中|Barajando|Mélange des cartes|خلط الأوراق|Karten mischen
Dealing new hands|Chia lại bài|重新发牌|重新發牌|다시 나누기|पत्ते बाँट रहे हैं|Membagikan ulang|Namimigay ng baraha|配り直し中|Repartiendo|Redistribution|توزيع الأوراق|Neu austeilen
Your hand|Bài của bạn|你的手牌|你的手牌|내 패|आपके पत्ते|Kartu Anda|Mga baraha mo|あなたの手札|Tu mano|Votre main|أوراقك|Deine Hand
Catch|Bắt|抓住|抓住|잡기|पकड़ें|Tangkap|Hulihin|指摘|Atrapar|Attraper|أمسك|Erwischen
Pass|Bỏ lượt|过牌|過牌|패스|पास|Lewati|Palampasin|パス|Pasar|Passer|تمرير|Passen
Take +4|Rút +4|摸四张|抽四張|4장 받기|4 उठाएँ|Ambil +4|Kumuha ng 4|4枚引く|Robar 4|Piocher 4|اسحب ٤|4 ziehen
Challenge|Thách đấu|质疑|質疑|도전|चुनौती दें|Tantang|Hamunin|チャレンジ|Desafiar|Contester|تحدي|Anzweifeln
Card drop|Tiếng đặt bài|落牌音效|出牌音效|카드 소리|पत्ते की ध्वनि|Suara kartu|Tunog ng baraha|カード音|Sonido de carta|Son de pose|صوت الورقة|Kartenton
Paper snap|Lật giấy|纸牌声|紙牌聲|종이 소리|कागज़|Kertas|Papel|紙の音|Papel|Papier|ورق|Papier
Wood tap|Gõ gỗ|木桌声|木桌聲|나무 소리|लकड़ी|Kayu|Kahoy|木の音|Madera|Bois|خشب|Holz
Bubble pop|Bong bóng|泡泡声|泡泡聲|물방울|बुलबुला|Gelembung|Bula|バブル|Burbuja|Bulle|فقاعة|Blase
Crystal|Pha lê|水晶|水晶|크리스털|क्रिस्टल|Kristal|Kristal|クリスタル|Cristal|Cristal|بلور|Kristall
Silent|Im lặng|静音|靜音|무음|मौन|Senyap|Tahimik|無音|Silencio|Silence|صامت|Stumm
Stickers|Nhãn dán|贴纸|貼圖|스티커|स्टिकर|Stiker|Sticker|スタンプ|Pegatinas|Stickers|ملصقات|Sticker
Sound off|Đã tắt âm|声音已关闭|聲音已關閉|소리 꺼짐|आवाज़ बंद|Suara mati|Walang tunog|消音中|Sin sonido|Son coupé|الصوت مكتوم|Ton aus
Connected browser tabs in this room|Các thẻ trình duyệt trong phòng|本房间已连接的浏览器标签页|本房間已連接的瀏覽器分頁|이 방에 연결된 브라우저 탭|कमरे से जुड़े ब्राउज़र टैब|Tab peramban di ruang ini|Mga tab na nakakonekta sa silid|この部屋の接続中のタブ|Pestañas conectadas a la sala|Onglets connectés à ce salon|علامات التبويب المتصلة بالغرفة|Verbundene Tabs im Raum
Shared with connected room tabs|Chia sẻ với thẻ đã kết nối|共享至已连接的标签页|分享至已連接的分頁|연결된 탭과 공유|जुड़े टैब में साझा|Dibagikan ke tab terhubung|Ibinahagi sa mga tab|接続タブと共有|Compartido con las pestañas|Partagé avec les onglets|مشترك مع علامات التبويب|Mit Raum-Tabs geteilt
A little extra for today|Quà thêm hôm nay|今日额外奖励|今日額外獎勵|오늘의 추가 보상|आज का खास इनाम|Bonus hari ini|Dagdag para sa araw na ito|今日のボーナス|Un extra para hoy|Bonus du jour|مكافأة اليوم|Extra für heute
Daily gift collected|Đã nhận quà|已领取每日礼物|已領取每日禮物|선물을 받았어요|इनाम मिल गया|Hadiah diterima|Nakuha ang regalo|受取完了|Regalo recibido|Cadeau reçu|تم استلام الهدية|Geschenk erhalten
Gift collected. See you tomorrow!|Đã nhận. Hẹn mai nhé!|已领取，明天见！|已領取，明天見！|내일 또 만나요!|इनाम मिला। कल मिलेंगे!|Sudah diambil. Sampai besok!|Nakuha na. Bukas ulit!|受取済み。また明日！|¡Recibido! ¡Hasta mañana!|Reçu. À demain !|تم الاستلام. إلى الغد!|Abgeholt. Bis morgen!
You|Bạn|你|你|나|आप|Kamu|Ikaw|あなた|Tú|Vous|أنت|Du
Your turn|Lượt của bạn|轮到你了|輪到你了|내 차례|आपकी बारी|Giliranmu|Tira mo|あなたの番|Tu turno|Votre tour|دورك|Du bist dran
Draw|Rút|摸牌|抽牌|뽑기|उठाएँ|Ambil|Bunot|引く|Robar|Piocher|اسحب|Ziehen
Draw one|Rút một lá|摸一张牌|抽一張牌|한 장 뽑기|एक पत्ता उठाएँ|Ambil satu|Bumunot ng isa|1枚引く|Roba una|Piocher une carte|اسحب ورقة|Eine ziehen
CALL|Gọi|喊|喊|외쳐|बोलें|Seru|Sigaw|コール|Grita|Dire|نادِ|Rufe
Table settings|Cài đặt bàn|牌桌设置|牌桌設定|테이블 설정|मेज़ सेटिंग्स|Setelan meja|Setting ng mesa|テーブル設定|Ajustes de mesa|Réglages de table|إعدادات الطاولة|Tischoptionen
Quick settings|Cài đặt nhanh|快捷设置|快速設定|빠른 설정|त्वरित सेटिंग्स|Setelan cepat|Mabilisang setting|クイック設定|Ajustes rápidos|Réglages rapides|إعدادات سريعة|Schnellzugriff
Table standings|Xếp hạng bàn|牌桌排名|牌桌排名|테이블 순위|मेज़ रैंकिंग|Peringkat meja|Ranggo sa mesa|現在の順位|Clasificación|Classement|ترتيب الطاولة|Tischrangliste
Fewest cards first.|Ít bài nhất xếp đầu.|按手牌从少到多排列。|依手牌數由少到多排列。|카드가 적은 순서예요.|सबसे कम पत्ते पहले।|Kartu paling sedikit di atas.|Una ang may pinakakaunting baraha.|手札が少ない順です。|De menos a más cartas.|Par nombre croissant de cartes.|الأقل أوراقًا أولًا.|Wenigste Karten zuerst.
Table chat|Chat tại bàn|牌桌聊天|牌桌聊天|테이블 채팅|मेज़ चैट|Obrolan meja|Chat sa mesa|テーブルチャット|Chat de mesa|Chat de table|دردشة الطاولة|Tischchat
Table reactions|Biểu cảm|牌桌表情|牌桌表情|테이블 반응|प्रतिक्रियाएँ|Reaksi meja|Reaksyon|リアクション|Reacciones|Réactions|تفاعلات الطاولة|Reaktionen
Send|Gửi|发送|傳送|보내기|भेजें|Kirim|Ipadala|送信|Enviar|Envoyer|إرسال|Senden
Message|Tin nhắn|消息|訊息|메시지|संदेश|Pesan|Mensahe|メッセージ|Mensaje|Message|رسالة|Nachricht
Quick|Nhanh|快捷|快速|빠른 응답|त्वरित|Cepat|Mabilis|定型文|Rápido|Rapide|سريع|Schnell
Gifts|Quà|礼物|禮物|선물|उपहार|Hadiah|Regalo|ギフト|Regalos|Cadeaux|الهدايا|Geschenke
Rabbit|Thỏ|兔子|兔子|토끼|खरगोश|Kelinci|Kuneho|うさぎ|Conejo|Lapin|أرنب|Hase
Try a message or reaction.|Gửi tin nhắn hoặc biểu cảm.|发送消息或表情吧。|傳送訊息或表情吧。|메시지나 반응을 보내세요.|संदेश या प्रतिक्रिया भेजें।|Kirim pesan atau reaksi.|Magpadala ng mensahe o reaksyon.|メッセージや反応を送ろう。|Envía un mensaje o reacción.|Envoyez un message ou une réaction.|أرسل رسالة أو تفاعلًا.|Sende eine Nachricht oder Reaktion.
Local only|Chỉ trên máy|仅本机|僅此裝置|이 기기만|केवल इस डिवाइस पर|Lokal saja|Sa device lang|この端末のみ|Solo local|En local|على هذا الجهاز فقط|Nur lokal
Messages clear when you leave|Rời bàn sẽ xóa tin nhắn|离开后清空消息|離開後清空訊息|나가면 메시지가 사라져요|जाने पर संदेश मिट जाएँगे|Pesan dihapus saat keluar|Mabubura ang mensahe paglabas|退席するとメッセージは消えます|Los mensajes se borran al salir|Les messages sont effacés en quittant|تُحذف الرسائل عند المغادرة|Nachrichten werden beim Verlassen gelöscht
Back to game|Về ván chơi|返回游戏|返回遊戲|게임으로|खेल पर लौटें|Kembali bermain|Balik sa laro|ゲームに戻る|Volver al juego|Retour au jeu|العودة للعبة|Zurück zum Spiel
Resume|Tiếp tục|继续|繼續|계속|जारी रखें|Lanjut|Ituloy|再開|Continuar|Reprendre|متابعة|Fortsetzen
Pause|Tạm dừng|暂停|暫停|일시 정지|रोकें|Jeda|Ihinto muna|一時停止|Pausa|Pause|إيقاف مؤقت|Pause
Mute|Tắt tiếng|静音|靜音|음소거|आवाज़ बंद|Bisukan|I-mute|消音|Silenciar|Couper le son|كتم الصوت|Stumm
Sound on|Bật tiếng|开启声音|開啟聲音|소리 켜기|आवाज़ चालू|Nyalakan suara|Buksan ang tunog|音を出す|Activar sonido|Activer le son|تشغيل الصوت|Ton an
Sort hand|Xếp bài|整理手牌|整理手牌|패 정렬|पत्ते सजाएँ|Urutkan kartu|Ayusin ang baraha|手札を整理|Ordenar cartas|Trier les cartes|ترتيب الأوراق|Hand sortieren
Unsort|Bỏ xếp|取消排序|取消排序|정렬 해제|क्रम हटाएँ|Urutan awal|Ibalik ang ayos|元に戻す|Desordenar|Annuler le tri|إلغاء الترتيب|Zurücksetzen
Checks|Kiểm tra|验证|驗證|검증|जाँच|Verifikasi|Suriin|検証|Verificar|Vérifier|تحقق|Prüfen
Standings|Xếp hạng|排名|排名|순위|रैंकिंग|Peringkat|Ranggo|順位|Posiciones|Classement|الترتيب|Rangliste
Leave table|Rời bàn|离开牌桌|離開牌桌|나가기|मेज़ छोड़ें|Keluar meja|Umalis sa mesa|退席|Salir de la mesa|Quitter la table|مغادرة الطاولة|Tisch verlassen
Leave this table?|Rời bàn này?|离开这张牌桌？|離開這個牌桌？|테이블을 떠날까요?|मेज़ छोड़ें?|Keluar dari meja?|Aalis sa mesa?|退席しますか？|¿Salir de la mesa?|Quitter cette table ?|مغادرة هذه الطاولة؟|Tisch verlassen?
Your current game will end for you.|Ván này sẽ kết thúc với bạn.|你将结束本局游戏。|你將結束本局遊戲。|현재 게임이 종료돼요.|आपका मौजूदा खेल समाप्त होगा।|Permainanmu akan berakhir.|Matatapos ang laro mo.|このゲームは終了します。|Tu partida terminará.|Votre partie prendra fin.|ستنتهي جولتك الحالية.|Deine aktuelle Partie endet.
Keep playing|Chơi tiếp|继续游戏|繼續遊戲|계속하기|खेलते रहें|Lanjut bermain|Ituloy ang laro|続ける|Seguir jugando|Continuer|مواصلة اللعب|Weiterspielen
Red|Đỏ|红色|紅色|빨강|लाल|Merah|Pula|赤|Rojo|Rouge|أحمر|Rot
Blue|Xanh dương|蓝色|藍色|파랑|नीला|Biru|Asul|青|Azul|Bleu|أزرق|Blau
Green|Xanh lá|绿色|綠色|초록|हरा|Hijau|Berde|緑|Verde|Vert|أخضر|Grün
Yellow|Vàng|黄色|黃色|노랑|पीला|Kuning|Dilaw|黄|Amarillo|Jaune|أصفر|Gelb
Wild|Đổi màu|万能牌|萬用牌|와일드|वाइल्ड|Bebas|Wild|ワイルド|Comodín|Joker|حر|Joker
Skip|Mất lượt|跳过|跳過|건너뛰기|बारी छोड़ें|Lewati|Laktaw|スキップ|Salto|Passer|تخطٍّ|Aussetzen
Reverse|Đảo chiều|反转|反轉|방향 전환|उलटें|Balik arah|Baliktad|リバース|Reversa|Inversion|عكس الاتجاه|Richtungswechsel
Draw Two|Rút hai|摸两张|抽兩張|두 장 뽑기|दो उठाएँ|Ambil dua|Bunot ng dalawa|2枚引く|Roba dos|Piocher deux|اسحب ورقتين|Zieh zwei
Swap|Đổi bài|换牌|換牌|패 교환|अदला-बदली|Tukar|Palit|手札交換|Intercambio|Échange|تبديل|Tausch
Shuffle|Trộn bài|洗牌|洗牌|섞기|फेंटें|Kocok|Balasa|シャッフル|Mezclar|Mélanger|خلط|Mischen
Custom|Tùy chọn|自定义|自訂|맞춤|कस्टम|Kustom|Pasadya|カスタム|Personalizado|Personnalisé|مخصص|Eigene Regel
Choose a color|Chọn màu|选择颜色|選擇顏色|색상 선택|रंग चुनें|Pilih warna|Pumili ng kulay|色を選ぶ|Elige un color|Choisir une couleur|اختر لونًا|Farbe wählen
Swap with whom?|Đổi với ai?|和谁换牌？|和誰換牌？|누구와 바꿀까요?|किससे बदलें?|Tukar dengan siapa?|Sino ang kapalit?|誰と交換しますか？|¿Con quién cambias?|Avec qui échanger ?|مع من ستبدّل؟|Mit wem tauschen?
Round results|Kết quả ván|本局结果|本局結果|라운드 결과|राउंड का नतीजा|Hasil ronde|Resulta|対戦結果|Resultados|Résultats|نتيجة الجولة|Rundenergebnis
You won!|Bạn thắng!|你赢了！|你贏了！|승리했어요!|आप जीत गए!|Kamu menang!|Panalo ka!|勝ちました！|¡Ganaste!|Victoire !|فزت!|Gewonnen!
Play again|Chơi lại|再来一局|再玩一局|다시 하기|फिर खेलें|Main lagi|Laro ulit|もう一度|Volver a jugar|Rejouer|العب مجددًا|Nochmal
Next round|Ván tiếp|下一局|下一局|다음 라운드|अगला राउंड|Ronde berikut|Susunod na laro|次のラウンド|Siguiente ronda|Manche suivante|الجولة التالية|Nächste Runde
Lobby|Sảnh|大厅|大廳|로비|लॉबी|Lobi|Lobby|ロビー|Sala|Accueil|الردهة|Lobby
Got it|Đã hiểu|知道了|知道了|확인|समझ गया|Mengerti|Nakuha ko|了解|Entendido|Compris|فهمت|Verstanden
Back|Quay lại|返回|返回|뒤로|वापस|Kembali|Bumalik|戻る|Volver|Retour|رجوع|Zurück
Done|Xong|完成|完成|완료|हो गया|Selesai|Tapos|完了|Listo|Terminé|تم|Fertig
Cancel|Hủy|取消|取消|취소|रद्द करें|Batal|Kanselahin|キャンセル|Cancelar|Annuler|إلغاء|Abbrechen
Close|Đóng|关闭|關閉|닫기|बंद करें|Tutup|Isara|閉じる|Cerrar|Fermer|إغلاق|Schließen
Save|Lưu|保存|儲存|저장|सहेजें|Simpan|I-save|保存|Guardar|Enregistrer|حفظ|Speichern
Original deck|Bộ gốc|原始牌组|原始牌組|기본 덱|मूल डेक|Dek asli|Orihinal na baraha|標準デッキ|Mazo original|Jeu original|المجموعة الأصلية|Originaldeck
Room ID|Mã phòng|房间号|房號|방 번호|कमरे की आईडी|ID ruang|ID ng silid|ルームID|ID de sala|Code du salon|معرّف الغرفة|Raum-ID
Join room|Vào phòng|加入房间|加入房間|방 입장|कमरे से जुड़ें|Gabung|Sumali|入室|Unirse|Rejoindre|انضم للغرفة|Beitreten
Create room|Tạo phòng|创建房间|建立房間|방 만들기|कमरा बनाएँ|Buat ruang|Gumawa ng silid|ルーム作成|Crear sala|Créer un salon|أنشئ غرفة|Raum erstellen
Private room|Phòng riêng|私人房间|私人房間|비공개 방|निजी कमरा|Ruang privat|Pribadong silid|プライベートルーム|Sala privada|Salon privé|غرفة خاصة|Privater Raum
Leave room|Rời phòng|离开房间|離開房間|방 나가기|कमरा छोड़ें|Keluar|Umalis|退室|Salir|Quitter|مغادرة الغرفة|Raum verlassen
Start game|Bắt đầu|开始游戏|開始遊戲|게임 시작|खेल शुरू करें|Mulai|Simulan|ゲーム開始|Empezar|Démarrer|ابدأ اللعب|Spiel starten
Copy code|Sao chép mã|复制代码|複製代碼|코드 복사|कोड कॉपी करें|Salin kode|Kopyahin|コードをコピー|Copiar código|Copier le code|نسخ الرمز|Code kopieren
Share invite|Chia sẻ lời mời|分享邀请|分享邀請|초대 공유|निमंत्रण भेजें|Bagikan undangan|Ibahagi|招待を共有|Compartir invitación|Partager l’invitation|شارك الدعوة|Einladung teilen
Invite|Mời|邀请|邀請|초대|बुलाएँ|Undang|Imbitahan|招待|Invitar|Inviter|دعوة|Einladen
Open|Trống|空位|空位|빈자리|खाली|Kosong|Bakante|空席|Libre|Libre|شاغر|Frei
Host|Chủ phòng|房主|房主|방장|मेज़बान|Tuan rumah|Host|ホスト|Anfitrión|Hôte|المضيف|Gastgeber
Ready to start|Sẵn sàng|准备就绪|準備就緒|준비 완료|तैयार|Siap mulai|Handa na|準備完了|Todo listo|Prêt à jouer|جاهز للبدء|Startbereit
Waiting for the host|Đợi chủ phòng|等待房主|等待房主|방장 대기 중|मेज़बान की प्रतीक्षा|Menunggu host|Hinihintay ang host|ホストを待っています|Esperando al anfitrión|En attente de l’hôte|بانتظار المضيف|Warte auf Gastgeber
Finding players|Đang tìm người chơi|正在匹配玩家|正在配對玩家|상대 찾는 중|खिलाड़ी ढूँढ रहे हैं|Mencari pemain|Naghahanap ng manlalaro|対戦相手を検索中|Buscando jugadores|Recherche de joueurs|جارٍ البحث عن لاعبين|Spielersuche
Searching|Đang tìm|搜索中|搜尋中|검색 중|खोज जारी|Mencari|Naghahanap|検索中|Buscando|Recherche|جارٍ البحث|Suche
Settings|Cài đặt|设置|設定|설정|सेटिंग्स|Setelan|Mga setting|設定|Ajustes|Réglages|الإعدادات|Einstellungen
Play settings|Cài đặt|游戏设置|遊戲設定|게임 설정|गेम सेटिंग्स|Setelan game|Mga setting|ゲーム設定|Ajustes|Réglages|إعدادات اللعب|Spieloptionen
Language|Ngôn ngữ|语言|語言|언어|भाषा|Bahasa|Wika|言語|Idioma|Langue|اللغة|Sprache
Quick messages|Tin nhắn nhanh|快捷消息|快速訊息|빠른 메시지|त्वरित संदेश|Pesan cepat|Mabilisang mensahe|定型文|Mensajes rápidos|Messages rapides|الرسائل السريعة|Schnellnachrichten
General|Chung|常规|一般|일반|सामान्य|Umum|Pangkalahatan|一般|General|Général|عام|Allgemein
Sound|Âm thanh|声音|聲音|사운드|ध्वनि|Suara|Tunog|サウンド|Sonido|Son|الصوت|Ton
Sound effects|Hiệu ứng âm thanh|音效|音效|효과음|ध्वनि प्रभाव|Efek suara|Mga tunog|効果音|Efectos de sonido|Effets sonores|المؤثرات الصوتية|Soundeffekte
Volume|Âm lượng|音量|音量|음량|आवाज़|Volume|Lakas ng tunog|音量|Volumen|Volume|مستوى الصوت|Lautstärke
Play sample|Nghe thử|试听|試聽|미리 듣기|सुनें|Coba suara|Pakinggan|試聴|Probar sonido|Écouter|تجربة الصوت|Anhören
On|Bật|开|開|켬|चालू|Aktif|Bukas|オン|Sí|Activé|تشغيل|An
Off|Tắt|关|關|끔|बंद|Mati|Patay|オフ|No|Désactivé|إيقاف|Aus
Confirm before playing|Xác nhận trước khi đánh|出牌前确认|出牌前確認|카드 내기 전 확인|पत्ता चलने से पहले पुष्टि|Konfirmasi sebelum main|Kumpirmahin ang tira|出す前に確認|Confirmar jugada|Confirmer le coup|تأكيد اللعب|Spielzug bestätigen
Large suit symbols|Biểu tượng lớn|大号花色符号|放大花色符號|큰 무늬 표시|बड़े चिह्न|Simbol besar|Malalaking simbolo|記号を大きく表示|Símbolos grandes|Grands symboles|رموز كبيرة|Große Symbole
Reduce motion|Giảm chuyển động|减少动画|減少動畫|동작 줄이기|एनिमेशन कम करें|Kurangi animasi|Bawasan ang galaw|動きを減らす|Reducir movimiento|Réduire les animations|تقليل الحركة|Weniger Bewegung
Vibrate on turn|Rung khi đến lượt|轮到我时振动|輪到我時震動|내 차례에 진동|बारी आने पर कंपन|Getar saat giliranmu|Vibrate sa iyong tira|手番で振動|Vibrar en mi turno|Vibrer à mon tour|اهتزاز عند دوري|Bei Zug vibrieren
Mute reactions|Tắt biểu cảm|屏蔽表情|隱藏表情|반응 숨기기|प्रतिक्रियाएँ छिपाएँ|Bisukan reaksi|Itago ang reaksyon|リアクション非表示|Silenciar reacciones|Masquer les réactions|كتم التفاعلات|Reaktionen aus
Mute chat|Tắt trò chuyện|屏蔽聊天|隱藏聊天|채팅 숨기기|चैट छिपाएँ|Bisukan obrolan|I-mute ang chat|チャット非表示|Silenciar chat|Masquer le chat|كتم الدردشة|Chat aus
Do not disturb|Không làm phiền|勿扰模式|勿擾模式|방해 금지|परेशान न करें|Jangan ganggu|Huwag istorbohin|通知をオフ|No molestar|Ne pas déranger|عدم الإزعاج|Nicht stören
Cycle daylight|Thay đổi ánh sáng|昼夜交替|日夜循環|낮과 밤 전환|दिन और रात|Siklus siang malam|Pag-ikot ng araw|昼夜の変化|Ciclo de luz|Cycle jour et nuit|تعاقب الليل والنهار|Tag und Nacht
Review your card before playing it.|Xem lại lá bài trước khi đánh.|出牌前再次查看卡牌。|出牌前再次查看卡牌。|카드를 내기 전에 확인해요.|चलने से पहले पत्ता देखें।|Periksa kartu sebelum dimainkan.|Suriin muna ang baraha.|出すカードを確認します。|Revisa la carta antes de jugarla.|Vérifiez la carte avant de la jouer.|راجع الورقة قبل لعبها.|Prüfe die Karte vor dem Ausspielen.
Use shapes to help identify colors.|Nhận biết màu qua hình dạng.|通过形状分辨颜色。|用形狀區分顏色。|모양으로 색상을 구분해요.|आकृतियों से रंग पहचानें।|Kenali warna dari bentuknya.|Kilalanin ang kulay sa hugis.|形で色を見分けます。|Distingue colores por su forma.|Distinguez les couleurs par la forme.|ميّز الألوان بالأشكال.|Erkenne Farben an Formen.
Turn off card flights and particles.|Tắt hiệu ứng bay và hạt.|关闭飞牌和粒子特效。|關閉飛牌和粒子特效。|카드 이동 및 입자 효과를 꺼요.|पत्तों की उड़ान और कण प्रभाव बंद करें।|Matikan animasi kartu dan partikel.|Patayin ang galaw ng baraha at mga epekto.|カードの移動や粒子演出をオフにします。|Desactiva vuelos y partículas.|Désactive les envols et les particules.|أوقف حركة الأوراق والمؤثرات.|Deaktiviert Kartenflug und Partikel.
A short buzz on supported devices.|Rung nhẹ nếu máy hỗ trợ.|支持的设备会短暂振动。|支援的裝置會短暫震動。|지원 기기에서 짧게 진동해요.|समर्थित डिवाइस पर हल्का कंपन।|Getaran singkat di perangkat yang mendukung.|Bahagyang pag-vibrate sa suportadong device.|対応端末で短く振動します。|Vibración breve en dispositivos compatibles.|Brève vibration sur appareil compatible.|اهتزاز قصير على الأجهزة المدعومة.|Kurze Vibration auf unterstützten Geräten.
Hide reactions at the table.|Ẩn biểu cảm trên bàn.|隐藏牌桌表情。|隱藏牌桌表情。|테이블의 반응을 숨겨요.|मेज़ पर प्रतिक्रियाएँ छिपाएँ।|Sembunyikan reaksi di meja.|Itago ang reaksyon sa mesa.|対戦中の反応を隠します。|Oculta las reacciones en la mesa.|Masque les réactions à la table.|إخفاء التفاعلات على الطاولة.|Blendet Reaktionen am Tisch aus.
Hide incoming chat messages.|Ẩn tin nhắn đến.|隐藏收到的消息。|隱藏收到的訊息。|받은 메시지를 숨겨요.|आने वाले संदेश छिपाएँ।|Sembunyikan pesan masuk.|Itago ang natatanggap na mensahe.|受信メッセージを隠します。|Oculta los mensajes recibidos.|Masque les messages reçus.|إخفاء الرسائل الواردة.|Blendet eingehende Nachrichten aus.
Pause friend requests and invites.|Tạm dừng lời mời kết bạn và chơi.|暂停好友请求和邀请。|暫停好友邀請和遊戲邀請。|친구 요청과 초대를 중지해요.|दोस्ती के अनुरोध और निमंत्रण रोकें।|Jeda permintaan teman dan undangan.|Ihinto muna ang mga kahilingan at imbitasyon.|友達申請と招待を一時停止します。|Pausa las solicitudes e invitaciones.|Suspend les demandes d’amis et invitations.|إيقاف طلبات الصداقة والدعوات مؤقتًا.|Pausiert Anfragen und Einladungen.
Change the lighting during play.|Đổi ánh sáng khi chơi.|游戏中变换光线。|遊戲中變換光線。|게임 중 조명이 바뀌어요.|खेल के दौरान रोशनी बदलें।|Ubah cahaya saat bermain.|Magpalit ng liwanag habang naglalaro.|ゲーム中に明るさが変化します。|Cambia la luz durante la partida.|Varie la lumière pendant la partie.|تغيير الإضاءة أثناء اللعب.|Ändert das Licht beim Spielen.
Classic|Cổ điển|经典|經典|클래식|क्लासिक|Klasik|Klasiko|クラシック|Clásico|Classique|كلاسيكي|Klassisch
Go Wild|Tự do|狂野模式|狂野模式|와일드|वाइल्ड|Bebas|Wild|ワイルド|Comodín|Joker|الجامح|Wild
Fun Pack|Vui chơi|趣味包|趣味包|재미 팩|मस्ती पैक|Paket seru|Saya Pack|お楽しみ|Diversión|Pack fun|حزمة المرح|Spaßpaket
Wild eights|Số 8 tự do|万能八|萬用八|와일드 8|वाइल्ड आठ|Delapan bebas|Wild na 8|ワイルド8|Ochos locos|Huit américain|الثمانية الحرة|Wilde Achten
4 games|4 trò chơi|4 种玩法|4 種玩法|게임 4종|4 खेल|4 permainan|4 na laro|4種類|4 juegos|4 jeux|٤ ألعاب|4 Spiele
Contest|Thi đấu|竞赛|競賽|대회|प्रतियोगिता|Turnamen|Paligsahan|大会|Torneo|Tournoi|بطولة|Turnier
Cup run|Đua cúp|冲击奖杯|挑戰獎盃|컵 도전|कप जीतें|Kejar piala|Palaro|カップ戦|Por la copa|Coupe|سباق الكأس|Pokal
Play with friends|Chơi cùng bạn|好友对战|好友對戰|친구 대전|दोस्तों संग खेलें|Main bersama|Kasama ang barkada|友達と遊ぶ|Con amigos|Entre amis|العب مع الأصدقاء|Mit Freunden
Play with|Chơi cùng|一起玩|一起玩|함께하기|साथ खेलें|Main dengan|Maglaro kasama|一緒に遊ぶ|Jugar con|Jouer avec|العب مع|Spielen mit
Friends|Bạn bè|好友|好友|친구|दोस्त|Teman|Mga kaibigan|友達|Amigos|Amis|الأصدقاء|Freunde
Practice|Luyện tập|练习|練習|연습|अभ्यास|Latihan|Sanay|練習|Práctica|Entraînement|تدريب|Üben
Play|Chơi|开始|開始|시작|खेलें|Main|Laro|プレイ|Jugar|Jouer|العب|Spielen
Mode|Chế độ|模式|模式|모드|मोड|Mode|Paraan|モード|Modo|Mode|وضع|Modus
Player|Người chơi|玩家|玩家|플레이어|खिलाड़ी|Pemain|Manlalaro|プレイヤー|Jugador|Joueur|لاعب|Spieler
Daily deal|Bài mỗi ngày|每日挑战|每日挑戰|오늘의 패|दैनिक खेल|Harian|Araw-araw|デイリー|Reto diario|Défi du jour|تحدي اليوم|Tagesrunde
Card guide|Hướng dẫn|卡牌指南|卡牌指南|카드 안내|पत्ते जानें|Panduan|Gabay|カード一覧|Guía|Guide|دليل الورق|Kartenhilfe
Clubhouse|Câu lạc bộ|俱乐部|俱樂部|클럽|क्लब|Klub|Klub|クラブ|Club|Club|النادي|Clubhaus
Free pass|Vé miễn phí|免费通行证|免費通行證|무료 패스|मुफ़्त पास|Pas gratis|Libreng pass|無料パス|Pase gratis|Pass gratuit|تذكرة مجانية|Gratispass
League|Giải đấu|联赛|聯賽|리그|लीग|Liga|Liga|リーグ|Liga|Ligue|الدوري|Liga
Daily gift|Quà ngày|每日礼物|每日禮物|매일 선물|रोज़ का उपहार|Hadiah|Regalo|毎日ギフト|Regalo diario|Cadeau|هدية اليوم|Tagesbonus
Personalize|Tùy chỉnh|个性化|個人化|꾸미기|सजाएँ|Sesuaikan|I-customize|着せ替え|Personalizar|Style|تخصيص|Anpassen
Contacts|Liên hệ|联系人|聯絡人|연락처|संपर्क|Kontak|Kontak|連絡先|Contactos|Contacts|جهات الاتصال|Kontakte
Store|Cửa hàng|商店|商店|상점|दुकान|Toko|Tindahan|ストア|Tienda|Boutique|المتجر|Shop
Rules|Luật chơi|规则|規則|규칙|नियम|Aturan|Mga tuntunin|ルール|Reglas|Règles|القواعد|Regeln
How to play|Cách chơi|玩法说明|玩法說明|게임 방법|कैसे खेलें|Cara main|Paano maglaro|遊び方|Cómo jugar|Comment jouer|طريقة اللعب|Spielanleitung
Bank|Ngân hàng|银行|銀行|은행|बैंक|Bank|Bangko|銀行|Banco|Banque|البنك|Bank
Profile|Hồ sơ|个人资料|個人資料|프로필|प्रोफ़ाइल|Profil|Profile|プロフィール|Perfil|Profil|الملف الشخصي|Profil
Free|Miễn phí|免费|免費|무료|मुफ़्त|Gratis|Libre|無料|Gratis|Gratuit|مجاني|Gratis
Free entry|Vào miễn phí|免费入场|免費入場|무료 입장|मुफ़्त प्रवेश|Masuk gratis|Libre ang sali|参加無料|Entrada libre|Entrée libre|دخول مجاني|Freier Eintritt
Single|Cá nhân|单人|單人|개인전|एकल|Solo|Solo|個人戦|Individual|Solo|فردي|Einzel
Island bots|Đấu với máy|对战电脑|對戰電腦|봇 대전|बॉट के साथ|Lawan bot|Laban sa bot|ボット対戦|Con bots|Contre les bots|ضد الروبوتات|Gegen Bots
Online|Trực tuyến|在线|線上|온라인|ऑनलाइन|Daring|Online|オンライン|En línea|En ligne|عبر الإنترنت|Online
No entry fee|Không phí vào|无需入场费|免入場費|참가비 없음|कोई शुल्क नहीं|Tanpa biaya|Walang bayad|参加費なし|Sin entrada|Sans frais|بلا رسوم|Ohne Gebühr
Match the color, number or symbol. Empty your hand to win.|Khớp màu, số hoặc biểu tượng. Hết bài trước để thắng.|匹配颜色、数字或符号。先出完牌者获胜。|配對顏色、數字或符號。先出完牌者獲勝。|색, 숫자, 기호 중 하나를 맞추세요. 먼저 패를 비우면 승리해요.|रंग, अंक या चिह्न मिलाएँ। पहले सारे पत्ते खत्म करें।|Cocokkan warna, angka, atau simbol. Habiskan kartu dulu untuk menang.|Itugma ang kulay, numero o simbolo. Manalo sa pag-ubos ng baraha.|色・数字・記号を合わせて、先に手札をなくすと勝ち。|Iguala el color, número o símbolo. Gana quien se quede sin cartas.|Associez couleur, numéro ou symbole. Videz votre main en premier.|طابق اللون أو الرقم أو الرمز. يفوز أول من ينهي أوراقه.|Passe Farbe, Zahl oder Symbol an. Werde zuerst alle Karten los.
# of 4 seats filled|Đã có #/4 người|已入座 #/4|已入座 #/4|#/4명 입장|#/4 सीटें भरीं|#/4 kursi terisi|#/4 puwesto|参加者 #/4人|#/4 jugadores|#/4 joueurs|# من 4 لاعبين|#/4 Plätze belegt
Bots join in|Bot vào sau|机器人加入倒计时|機器人加入倒數|봇 참여까지|बॉट जुड़ेंगे|Bot masuk dalam|Sasali ang bot sa|ボット参加まで|Bots en|Robots dans|تنضم الروبوتات خلال|Bots in
Copy invite code|Sao chép mã|复制邀请码|複製邀請碼|초대 코드 복사|कोड कॉपी करें|Salin kode|Kopyahin ang code|招待コードをコピー|Copiar código|Copier le code|نسخ رمز الدعوة|Code kopieren
Match the color or symbol|Khớp màu hoặc ký hiệu|匹配颜色或符号|配對顏色或符號|색이나 기호를 맞추세요|रंग या चिह्न मिलाएँ|Cocokkan warna atau simbol|Itugma ang kulay o simbolo|色か記号を合わせよう|Iguala color o símbolo|Associez couleur ou symbole|طابق اللون أو الرمز|Farbe oder Symbol anlegen
Match|Ghép|匹配|配對|맞추기|मिलाएँ|Cocokkan|Itugma|合わせる|Combina|Associez|طابق|Passend zu
or|hoặc|或|或|또는|या|atau|o|または|o|ou|أو|oder
Play card|Đánh bài|出牌|出牌|카드 내기|पत्ता चलें|Mainkan kartu|Itira|出す|Jugar carta|Jouer la carte|العب الورقة|Karte spielen
Swap Hands|Đổi bài|交换手牌|交換手牌|손패 교환|पत्ते बदलें|Tukar kartu|Palit ng baraha|手札交換|Intercambio|Échange de mains|تبادل الأوراق|Handtausch
Shuffle Hands|Trộn bài|重洗手牌|重洗手牌|손패 섞기|पत्ते फेंटें|Kocok kartu|Balasahin|手札シャッフル|Mezclar manos|Mélange des mains|خلط الأوراق|Hände mischen
House Wild|Luật riêng|自定义万能牌|自訂萬用牌|맞춤 와일드|खास वाइल्ड|Wild khusus|Sariling Wild|カスタムワイルド|Comodín especial|Joker maison|ورقة حرة خاصة|Hausjoker
Pick the next color.|Chọn màu tiếp theo.|选择下个颜色。|選擇下個顏色。|다음 색을 고르세요.|अगला रंग चुनें।|Pilih warna berikutnya.|Piliin ang susunod na kulay.|次の色を選びます。|Elige el siguiente color.|Choisissez la prochaine couleur.|اختر اللون التالي.|Wähle die nächste Farbe.
The next player misses a turn.|Người tiếp theo mất lượt.|下一位玩家跳过一轮。|下一位玩家跳過一輪。|다음 사람은 한 번 쉬어요.|अगले खिलाड़ी की बारी छूटेगी।|Pemain berikutnya kehilangan giliran.|Lalaktawan ang susunod na manlalaro.|次の人を飛ばします。|El siguiente pierde el turno.|Le joueur suivant passe son tour.|يفقد اللاعب التالي دوره.|Die nächste Person setzt aus.
Change direction. With two players, play again.|Đảo chiều. Nếu có 2 người, bạn đánh tiếp.|反转方向。两人时再出一次。|反轉方向。兩人時再出一次。|방향을 바꿔요. 둘이라면 한 번 더 내요.|दिशा बदलें। दो खिलाड़ी हों तो फिर खेलें।|Balik arah. Jika berdua, main lagi.|Baligtarin ang ikot. Kung dalawa kayo, tira ka ulit.|順番を反転。2人ならもう一度。|Cambia el sentido. Si sois dos, repites.|Inversez le sens. À deux, rejouez.|اعكس الاتجاه. إذا كنتما اثنين، العب مجددًا.|Richtung wechseln. Zu zweit spielst du erneut.
Draw two and miss a turn.|Rút hai lá và mất lượt.|摸两张并跳过一轮。|抽兩張並跳過一輪。|두 장 뽑고 한 번 쉬어요.|दो पत्ते उठाएँ और बारी छोड़ें।|Ambil dua dan lewati giliran.|Bumunot ng dalawa at lumaktaw.|2枚引いて1回休み。|Roba dos y pierde el turno.|Piochez deux cartes et passez.|اسحب ورقتين وفوّت دورك.|Zwei ziehen und aussetzen.
The next player draws two, then takes their turn.|Người tiếp theo rút hai lá rồi đánh.|下家摸两张后出牌。|下家抽兩張後出牌。|다음 사람이 두 장 뽑고 진행해요.|अगला खिलाड़ी दो पत्ते उठाकर खेलेगा।|Pemain selanjutnya ambil dua lalu main.|Bubunot ng dalawa ang kasunod bago tumira.|次の人は2枚引いてから出します。|El siguiente roba dos y juega.|Le suivant pioche deux cartes puis joue.|يسحب التالي ورقتين ثم يلعب.|Die nächste Person zieht zwei und spielt.
Choose a color. Next player draws four and skips. Only legal without the active color.|Chọn màu. Người sau rút bốn lá và mất lượt. Chỉ dùng khi không có màu hiện tại.|选颜色。下家摸四张并跳过。没有当前颜色时才可出。|選顏色。下家抽四張並跳過。沒有目前顏色時才可出。|현재 색이 없을 때만 사용해요. 색을 정하고 다음 사람은 네 장 뽑고 쉬어요.|मौजूदा रंग न हो तभी खेलें। रंग चुनें। अगला खिलाड़ी चार पत्ते उठाकर बारी छोड़ेगा।|Hanya jika tak punya warna aktif. Pilih warna. Pemain berikutnya ambil empat dan lewat.|Kung wala kang kaparehong kulay, pumili ng kulay. Bubunot ng apat ang kasunod at lalaktaw.|場の色がない時だけ使えます。色を選び、次の人は4枚引いて休みます。|Solo si no tienes el color actual. Elige color. El siguiente roba cuatro y pasa.|Sans la couleur en jeu seulement. Choisissez une couleur. Le suivant pioche quatre cartes et passe.|فقط إذا لم تملك اللون الحالي. اختر لونًا. يسحب التالي أربع أوراق ويفوّت دوره.|Nur ohne die aktuelle Farbe. Wähle eine Farbe. Die nächste Person zieht vier und setzt aus.
Trade hands with an opponent and pick a color.|Đổi bài với đối thủ rồi chọn màu.|与对手交换手牌并选色。|與對手交換手牌並選色。|상대와 패를 바꾸고 색을 골라요.|विरोधी से पत्ते बदलें और रंग चुनें।|Tukar kartu dengan lawan lalu pilih warna.|Makipagpalit ng baraha at pumili ng kulay.|相手と手札を交換し、色を選びます。|Cambia tu mano con un rival y elige color.|Échangez votre main avec un adversaire et choisissez la couleur.|بادل أوراقك مع خصم واختر لونًا.|Tausche die Hand mit einem Gegner und wähle eine Farbe.
Mix all hands and deal again, then choose a color.|Trộn bài của mọi người, chia lại rồi chọn màu.|混洗所有手牌并重新发牌，再选颜色。|混洗所有手牌並重新發牌，再選顏色。|모두의 패를 섞어 다시 나눈 후 색을 골라요.|सभी पत्ते फेंटकर फिर बाँटें और रंग चुनें।|Kocok dan bagikan ulang semua kartu, lalu pilih warna.|Balasahin at ipamahagi ulit ang mga baraha, saka pumili ng kulay.|全員の手札を混ぜて配り直し、色を選びます。|Mezcla y reparte todas las manos. Elige color.|Mélangez et redistribuez les mains, puis choisissez la couleur.|اخلط كل الأيدي ووزّعها من جديد ثم اختر لونًا.|Mische alle Hände und teile neu aus. Wähle eine Farbe.
Choose a color and apply the selected house rule.|Chọn màu và áp dụng luật riêng.|选颜色并应用自定义规则。|選顏色並套用自訂規則。|색을 고르고 선택한 규칙을 적용해요.|रंग चुनकर तय नियम लगाएँ।|Pilih warna dan terapkan aturan khusus.|Pumili ng kulay at sundin ang napiling tuntunin.|色を選び、設定したルールを適用します。|Elige color y aplica la regla de la casa.|Choisissez la couleur et appliquez la règle maison.|اختر لونًا وطبّق القاعدة المختارة.|Wähle eine Farbe und wende die Hausregel an.
Empty your hand first. Match the top card by color, number or icon. Tap a raised card to play it.|Hết bài trước để thắng. Khớp lá trên cùng theo màu, số hoặc biểu tượng. Chạm lá nhô lên để đánh.|先出完手牌者获胜。按颜色、数字或图标匹配顶牌。点击抬起的牌即可出牌。|先出完手牌者獲勝。依顏色、數字或圖示配對頂牌。點擊抬起的牌即可出牌。|먼저 손패를 모두 내면 이깁니다. 맨 위 카드와 색, 숫자 또는 아이콘을 맞추세요. 올라온 카드를 눌러 내세요.|सबसे पहले अपने सारे पत्ते खत्म करें। ऊपर वाले पत्ते से रंग, नंबर या चिह्न मिलाएँ। उठे हुए पत्ते पर टैप करके चलें।|Habiskan kartumu lebih dulu. Cocokkan kartu teratas berdasarkan warna, angka, atau ikon. Ketuk kartu yang terangkat untuk memainkannya.|Ubusin muna ang hawak mo. Itugma ang nasa ibabaw ayon sa kulay, numero o icon. I-tap ang nakaangat na baraha para ilaro.|先に手札をなくした人の勝ち。場札と色・数字・マークを合わせます。浮き上がったカードをタップして出します。|Vacía tu mano primero. Combina la carta superior por color, número o símbolo. Toca una carta elevada para jugarla.|Videz votre main en premier. Associez la carte du dessus par couleur, chiffre ou symbole. Touchez une carte surélevée pour la jouer.|أفرغ يدك أولًا. طابق الورقة العليا باللون أو الرقم أو الرمز. اضغط على ورقة مرفوعة للعبها.|Leere zuerst deine Hand. Passe die oberste Karte nach Farbe, Zahl oder Symbol an. Tippe auf eine angehobene Karte, um sie zu spielen.
You may draw one instead of playing, even if a card matches. Drawing ends your turn. When no cards are left to draw, you must play a match.|Bạn có thể rút một lá thay vì đánh, kể cả khi có lá khớp. Rút bài sẽ kết thúc lượt. Khi không còn bài để rút, bạn phải đánh lá khớp.|即使有可出的牌，也可以选择摸一张牌代替出牌。摸牌后回合结束。没有牌可摸时，必须打出匹配的牌。|即使有可出的牌，也可以選擇抽一張牌代替出牌。抽牌後回合結束。沒有牌可抽時，必須打出配對的牌。|낼 카드가 있어도 대신 한 장을 뽑을 수 있습니다. 뽑으면 차례가 끝납니다. 더 뽑을 카드가 없으면 맞는 카드를 내야 합니다.|मेल खाने वाला पत्ता होने पर भी आप चलने की जगह एक पत्ता उठा सकते हैं। पत्ता उठाने से आपकी बारी खत्म होती है। उठाने को पत्ते न बचें तो मेल खाने वाला पत्ता चलना होगा।|Kamu boleh mengambil satu kartu alih-alih bermain, meski ada kartu yang cocok. Mengambil kartu mengakhiri giliranmu. Jika tidak ada kartu tersisa untuk diambil, kamu harus memainkan kartu yang cocok.|Puwede kang bumunot ng isa sa halip na maglaro, kahit may tumutugmang baraha. Matatapos ang turn mo pagbunot. Kapag wala nang mabubunot, kailangan mong ilaro ang tumutugma.|出せるカードがあっても、代わりに1枚引けます。引くと手番は終わります。引けるカードがないときは、合うカードを出す必要があります。|Puedes robar una carta en lugar de jugar, aunque tengas una que coincida. Robar termina tu turno. Si no quedan cartas para robar, debes jugar una que coincida.|Vous pouvez piocher une carte au lieu de jouer, même si une carte correspond. Piocher termine votre tour. S'il ne reste rien à piocher, vous devez jouer une carte qui correspond.|يمكنك سحب ورقة بدل اللعب حتى لو كانت لديك ورقة مطابقة. السحب ينهي دورك. إذا لم تبقَ أوراق للسحب فعليك لعب ورقة مطابقة.|Du darfst statt zu spielen eine Karte ziehen, auch wenn eine Karte passt. Ziehen beendet deinen Zug. Ist nichts mehr zum Ziehen da, musst du eine passende Karte spielen.
You may draw one instead of playing. If it matches, play only that card or pass.|Bạn có thể rút một lá thay vì đánh. Nếu lá đó khớp, chỉ được đánh lá đó hoặc bỏ lượt.|你可以摸一张牌代替出牌。若摸到的牌能出，只能出这张牌或跳过。|你可以抽一張牌代替出牌。若抽到的牌能出，只能出這張牌或略過。|대신 한 장을 뽑을 수 있습니다. 뽑은 카드가 맞으면 그 카드만 내거나 넘기세요.|आप चलने की जगह एक पत्ता उठा सकते हैं। अगर वह मेल खाए, तो सिर्फ़ वही पत्ता चलें या पास करें।|Kamu boleh mengambil satu kartu alih-alih bermain. Jika cocok, mainkan hanya kartu itu atau lewati.|Puwede kang bumunot ng isa sa halip na maglaro. Kapag tumugma, iyon lang ang puwedeng ilaro o pumasa.|代わりに1枚引けます。合う場合は、そのカードだけを出すかパスします。|Puedes robar una carta en lugar de jugar. Si coincide, juega solo esa carta o pasa.|Vous pouvez piocher une carte au lieu de jouer. Si elle correspond, jouez seulement cette carte ou passez.|يمكنك سحب ورقة بدل اللعب. إذا طابقت، العب تلك الورقة فقط أو مرّر.|Du darfst statt zu spielen eine Karte ziehen. Passt sie, spiele nur diese Karte oder passe.
With two cards, tap Call ONO before playing down to one. Missed it? Call before someone catches you. A catch adds two cards. The next play or draw closes the window. Teammates cannot catch each other.|Khi còn hai lá, chạm Gọi ONO trước khi đánh xuống còn một. Quên rồi? Hãy gọi trước khi bị bắt. Bị bắt sẽ thêm hai lá. Lượt đánh hoặc rút tiếp theo sẽ đóng cơ hội này. Đồng đội không thể bắt nhau.|剩两张牌时，出到一张前点“喊 ONO”。忘了？在被抓之前补喊。被抓要加两张牌。下一次出牌或摸牌后机会关闭。队友之间不能互抓。|剩兩張牌時，出到一張前點「喊 ONO」。忘了？在被抓之前補喊。被抓要加兩張牌。下一次出牌或抽牌後機會關閉。隊友之間不能互抓。|카드가 두 장일 때 한 장으로 줄이기 전에 ONO 외치기를 누르세요. 놓쳤나요? 잡히기 전에 외치세요. 잡히면 카드 두 장을 받습니다. 다음 플레이나 뽑기로 기회가 끝납니다. 같은 팀끼리는 잡을 수 없습니다.|दो पत्ते बचें तो एक पर आने से पहले Call ONO दबाएँ। भूल गए? पकड़े जाने से पहले बोल दें। पकड़े गए तो दो पत्ते जुड़ते हैं। अगली चाल या पत्ता उठाने पर मौका खत्म। साथी एक-दूसरे को नहीं पकड़ सकते।|Saat tersisa dua kartu, ketuk Panggil ONO sebelum menyisakan satu. Terlewat? Panggil sebelum ada yang menangkapmu. Tertangkap menambah dua kartu. Permainan atau pengambilan berikutnya menutup kesempatan. Rekan satu tim tidak bisa saling menangkap.|Kapag dalawa na lang, i-tap ang Tawag ONO bago bumaba sa isa. Nakalimutan? Tumawag bago ka mahuli. Dalawang baraha ang dagdag kapag nahuli. Sarado na ang pagkakataon sa susunod na laro o bunot. Hindi puwedeng hulihin ng magkakampi ang isa't isa.|残り2枚のとき、1枚にする前に「ONO」を押します。忘れたら捕まる前に宣言を。捕まると2枚追加。次のプレイか引きで機会は終わります。チームメイト同士は捕まえられません。|Con dos cartas, toca Cantar ONO antes de quedarte con una. ¿Lo olvidaste? Canta antes de que te atrapen. Si te atrapan, robas dos cartas. La siguiente jugada o robo cierra la oportunidad. Los compañeros de equipo no pueden atraparse.|Avec deux cartes, touchez Annoncer ONO avant de descendre à une. Oublié ? Annoncez avant d'être pris. Être pris ajoute deux cartes. Le prochain coup ou la prochaine pioche ferme l'occasion. Les coéquipiers ne peuvent pas se prendre entre eux.|عندما تبقى ورقتان، اضغط نادِ ONO قبل أن تبقى ورقة واحدة. نسيت؟ نادِ قبل أن يمسكك أحد. الإمساك يضيف ورقتين. اللعبة أو السحبة التالية تغلق الفرصة. لا يمكن لأعضاء الفريق الإمساك ببعضهم.|Bei zwei Karten tippe auf ONO rufen, bevor du auf eine Karte gehst. Vergessen? Rufe, bevor dich jemand erwischt. Erwischt werden bringt zwei Karten. Der nächste Zug oder das nächste Ziehen schließt das Fenster. Teammitglieder können sich nicht gegenseitig erwischen.
Start with ten cards instead of seven.|Bắt đầu với mười lá thay vì bảy.|开局十张牌，而不是七张。|開局十張牌，而不是七張。|일곱 장 대신 열 장으로 시작합니다.|सात की जगह दस पत्तों से शुरू करें।|Mulai dengan sepuluh kartu, bukan tujuh.|Magsimula sa sampung baraha sa halip na pito.|7枚ではなく10枚で始めます。|Empieza con diez cartas en lugar de siete.|Commencez avec dix cartes au lieu de sept.|ابدأ بعشر أوراق بدل سبع.|Starte mit zehn statt sieben Karten.
Every 8 is wild. Play it on any card to switch to its printed color.|Đánh 8 lên bất kỳ lá nào để đổi sang màu của lá 8.|8 可打在任意牌上，颜色变为该 8 的颜色。|8 可打在任意牌上，顏色變為該 8 的顏色。|8은 어디든 낼 수 있고 그 색으로 바뀌어요.|किसी पर भी 8 चलें। रंग 8 का होगा।|Mainkan 8 di atas apa pun untuk mengganti warna ke warna 8.|Puwede ang 8 sa kahit ano. Kulay nito ang masusunod.|8は何にでも出せ、8の色に変わります。|Juega un 8 sobre cualquier carta para cambiar a su color.|Posez un 8 sur toute carte pour imposer sa couleur.|العب 8 فوق أي ورقة ليتغير اللون إلى لونه.|Jede 8 passt überall und bestimmt die Farbe.
Daily gifts|Quà hằng ngày|每日礼物|每日禮物|일일 선물|रोज़ का उपहार|Hadiah harian|Regalo sa araw-araw|毎日のギフト|Regalos diarios|Cadeaux du jour|هدايا اليوم|Tägliche Geschenke
Day #|Ngày #|第 # 天|第 # 天|#일차|दिन #|Hari #|Araw #|#日目|Día #|Jour #|اليوم #|Tag #
Claim # coins|Nhận # xu|领取 # 金币|領取 # 金幣|코인 #개 받기|# सिक्के पाएँ|Ambil # koin|Kunin ang # barya|#コイン受取|Recibir # monedas|Recevoir # pièces|استلم # عملة|# Münzen abholen
Bonus|Thưởng|奖励|獎勵|보너스|बोनस|Bonus|Bonus|ボーナス|Bonificación|Bonus|إضافي|Bonus
Equipped|Đang dùng|已装备|已裝備|장착 중|लगा है|Terpasang|Suot|装備中|Equipado|Équipé|مجهّز|Aktiv
Owned only|Đã có|仅已拥有|僅已擁有|보유만|सिर्फ़ अपने|Milik saya|Akin lang|所持のみ|Solo míos|Possédés|مقتنياتي|Eigene
All owned|Đã có đủ|全部拥有|全部擁有|모두 보유|सभी अपने|Semua dimiliki|Lahat akin|全て所持|Todos tuyos|Tout acquis|تملك الكل|Alle im Besitz
Change language|Đổi ngôn ngữ|切换语言|切換語言|언어 변경|भाषा बदलें|Ubah bahasa|Baguhin ang wika|言語変更|Cambiar idioma|Changer de langue|تغيير اللغة|Sprache ändern
# left|Còn #|剩余 # 张|剩餘 # 張|#장 남음|# बाकी|Sisa #|# natira|残り#枚|Quedan #|# restantes|بقي #|# übrig
Result card|Thẻ kết quả|战绩卡|戰績卡|결과 카드|परिणाम कार्ड|Kartu hasil|Resulta|結果カード|Tarjeta de resultado|Carte de résultat|بطاقة النتيجة|Ergebniskarte
Replay checked|Đã kiểm tra|回放已验证|回放已驗證|검증 완료|सत्यापित रीप्ले|Tayangan terverifikasi|Nasuri ang replay|検証済み|Repetición verificada|Partie vérifiée|تم التحقق|Geprüft
# moves|# lượt|# 步|# 步|#수|# चालें|# langkah|# tira|#手|# movimientos|# coups|# نقلات|# Züge
# plays|# lần đánh|出牌 # 次|出牌 # 次|#회 플레이|# बार खेला|# permainan|# laro|#回|# jugadas|# actions|# لعبات|# Spielzüge
Privacy|Quyền riêng tư|隐私|隱私|개인정보|गोपनीयता|Privasi|Pagkapribado|プライバシー|Privacidad|Confidentialité|الخصوصية|Datenschutz
Help|Trợ giúp|帮助|說明|도움말|मदद|Bantuan|Tulong|ヘルプ|Ayuda|Aide|مساعدة|Hilfe
# of 5 rounds|#/5 ván|#/5 局|#/5 局|#/5판|#/5 राउंड|#/5 ronde|#/5 laro|#/5ラウンド|#/5 rondas|#/5 manches|#/5 جولات|#/5 Runden
# cards|# lá|# 张|# 張|#장|# पत्ते|# kartu|# baraha|#枚|# cartas|# cartes|# أوراق|# Karten
Lv. #|Cấp #|# 级|# 級|레벨 #|स्तर #|Lv. #|Antas #|Lv. #|Nv. #|Niv. #|المستوى #|Stufe #
Win # coins|Thắng nhận # xu|获胜得 # 金币|獲勝得 # 金幣|승리 시 코인 #개|जीत पर # सिक्के|Menang # koin|Manalo ng # barya|勝利で#コイン|Gana # monedas|Gagnez # pièces|اربح # عملة|Gewinne # Münzen
# coins|# xu|# 金币|# 金幣|코인 #개|# सिक्के|# koin|# barya|#コイン|# monedas|# pièces|# عملة|# Münzen
# gems|# ngọc|# 宝石|# 寶石|보석 #개|# रत्न|# permata|# hiyas|#ジェム|# gemas|# gemmes|# جوهرة|# Edelsteine
Coins|Xu|金币|金幣|코인|सिक्के|Koin|Barya|コイン|Monedas|Pièces|عملات|Münzen
Gems|Ngọc|宝石|寶石|보석|रत्न|Permata|Hiyas|ジェム|Gemas|Gemmes|جواهر|Edelsteine
Collect # more coins to unlock this table.|Cần thêm # xu để mở bàn.|再收集 # 金币解锁此桌。|再收集 # 金幣解鎖此桌。|코인 #개가 더 필요해요.|इस टेबल के लिए # और सिक्के चाहिए।|Perlu # koin lagi untuk meja ini.|Kulang ng # barya para sa mesang ito.|この卓の解放まであと#コイン。|Faltan # monedas para desbloquear la mesa.|Il manque # pièces pour débloquer cette table.|اجمع # عملة إضافية لفتح الطاولة.|Noch # Münzen bis zur Freischaltung.
You win when either teammate goes out.|Một người trong đội hết bài là thắng.|任一队员出完牌即获胜。|任一隊員出完牌即獲勝。|한 명만 패를 비워도 팀이 이겨요.|टीम का कोई भी खिलाड़ी पत्ते खत्म करे तो जीत।|Jika satu pemain kehabisan kartu, tim menang.|Panalo kapag naubos ang baraha ng isa sa inyo.|チームのどちらかが上がれば勝ち。|Ganáis si uno se queda sin cartas.|Un seul joueur sans cartes fait gagner son équipe.|تفوزان عندما ينهي أحدكما أوراقه.|Es reicht, wenn einer von euch alle Karten ablegt.
View bank|Mở ngân hàng|查看银行|查看銀行|은행 보기|बैंक देखें|Buka bank|Buksan ang bangko|銀行を見る|Ver banco|Voir la banque|عرض البنك|Zur Bank
Reactions|Cảm xúc|表情|表情|반응|प्रतिक्रियाएँ|Reaksi|Mga reaksyon|リアクション|Reacciones|Réactions|التفاعلات|Reaktionen
Write a message|Viết tin nhắn|输入消息|輸入訊息|메시지 입력|संदेश लिखें|Tulis pesan|Magpadala ng mensahe|メッセージを入力|Escribe un mensaje|Écrire un message|اكتب رسالة|Nachricht schreiben
Preview|Xem trước|预览|預覽|미리 보기|झलक|Pratinjau|Silipin|プレビュー|Vista previa|Aperçu|معاينة|Vorschau
Effects volume|Âm lượng hiệu ứng|音效音量|音效音量|효과음 크기|ध्वनि की तीव्रता|Volume efek|Lakas ng tunog|効果音量|Volumen de efectos|Volume des effets|صوت المؤثرات|Effektlautstärke
Private table|Bàn riêng|私人牌桌|私人牌桌|비공개 테이블|निजी टेबल|Meja privat|Pribadong mesa|プライベート卓|Mesa privada|Table privée|طاولة خاصة|Privater Tisch
Room settings|Cài đặt phòng|房间设置|房間設定|방 설정|कमरे की सेटिंग्स|Setelan ruang|Mga setting ng silid|ルーム設定|Ajustes de sala|Réglages du salon|إعدادات الغرفة|Raumoptionen
Back to room|Về phòng|返回房间|返回房間|방으로|कमरे में लौटें|Kembali ke ruang|Bumalik sa silid|ルームに戻る|Volver a la sala|Retour au salon|العودة إلى الغرفة|Zurück zum Raum
Reward ready|Có thưởng|可领奖|可領獎|보상 준비 완료|इनाम तैयार|Hadiah siap|May gantimpala|報酬あり|Premio listo|Gain disponible|المكافأة جاهزة|Belohnung bereit
Claim|Nhận|领取|領取|받기|पाएँ|Ambil|Kunin|受け取る|Recibir|Récupérer|استلم|Abholen
Claimed|Đã nhận|已领取|已領取|받음|मिल गया|Diambil|Nakuha na|受取済み|Recibido|Reçu|تم الاستلام|Abgeholt
Locked|Đã khóa|未解锁|未解鎖|잠김|लॉक है|Terkunci|Naka-lock|ロック中|Bloqueado|Verrouillé|مغلق|Gesperrt
In use|Đang dùng|使用中|使用中|사용 중|लागू है|Dipakai|Gamit ngayon|使用中|En uso|Utilisé|مستخدم|Aktiv
Use|Dùng|使用|使用|사용|लगाएँ|Pakai|Gamitin|使う|Usar|Utiliser|استخدم|Nutzen
Equip|Trang bị|装备|裝備|장착|लगाएँ|Pasang|Isuot|装備|Equipar|Équiper|تجهيز|Anlegen
Unlock|Mở khóa|解锁|解鎖|잠금 해제|अनलॉक|Buka|I-unlock|解放|Desbloquear|Débloquer|افتح|Freischalten
Buy|Mua|购买|購買|구매|खरीदें|Beli|Bilhin|購入|Comprar|Acheter|شراء|Kaufen
Owned|Đã có|已拥有|已擁有|보유|आपका|Dimiliki|Pag-aari|所持|En propiedad|Acquis|مملوك|In Besitz
In your collection|Đã sở hữu|已收藏|已收藏|보유 중|आपके संग्रह में|Dalam koleksi|Nasa koleksyon mo|所持しています|En tu colección|Dans votre collection|ضمن مجموعتك|In deiner Sammlung
Avatars|Ảnh đại diện|头像|頭像|아바타|अवतार|Avatar|Mga avatar|アバター|Avatares|Avatars|الشخصيات|Avatare
Frames|Khung|头像框|頭像框|테두리|फ़्रेम|Bingkai|Mga frame|フレーム|Marcos|Cadres|الإطارات|Rahmen
Effects|Hiệu ứng|特效|特效|효과|इफ़ेक्ट|Efek|Epekto|演出|Efectos|Effets|المؤثرات|Effekte
Card themes|Mẫu bài|卡牌主题|卡牌主題|카드 테마|ताश की थीम|Tema kartu|Tema ng baraha|カードテーマ|Temas de cartas|Thèmes de cartes|سمات الورق|Kartendesigns
Cards|Lá bài|卡牌|卡牌|카드|पत्ते|Kartu|Baraha|カード|Cartas|Cartes|الأوراق|Karten
Scenes|Phong cảnh|场景|場景|배경|दृश्य|Latar|Tanawin|背景|Fondos|Décors|المناظر|Kulissen
Islands|Đảo|岛屿|島嶼|섬|द्वीप|Pulau|Mga isla|島|Islas|Îles|الجزر|Inseln
Edit avatar|Sửa ảnh đại diện|编辑头像|編輯頭像|아바타 편집|अवतार बदलें|Ubah avatar|Baguhin ang avatar|アバター編集|Editar avatar|Modifier l’avatar|تعديل الشخصية|Avatar ändern
Player profile|Hồ sơ người chơi|玩家资料|玩家資料|플레이어 프로필|खिलाड़ी प्रोफ़ाइल|Profil pemain|Profile ng manlalaro|プレイヤー情報|Perfil del jugador|Profil du joueur|ملف اللاعب|Spielerprofil
Player stats|Thống kê|玩家数据|玩家數據|플레이어 통계|आँकड़े|Statistik pemain|Mga istatistika|戦績|Estadísticas|Statistiques|إحصاءات اللاعب|Spielstatistik
Missions|Nhiệm vụ|任务|任務|미션|मिशन|Misi|Mga misyon|ミッション|Misiones|Missions|المهام|Aufgaben
Badges|Huy hiệu|徽章|徽章|배지|बैज|Lencana|Mga badge|バッジ|Insignias|Badges|الشارات|Abzeichen
Rankings|Xếp hạng|排行榜|排行榜|순위|रैंकिंग|Peringkat|Ranggo|ランキング|Clasificación|Classement|التصنيف|Rangliste
History|Lịch sử|历史记录|歷史記錄|기록|इतिहास|Riwayat|Kasaysayan|履歴|Historial|Historique|السجل|Verlauf
Inbox|Hộp thư|收件箱|收件匣|받은편지함|इनबॉक्स|Kotak masuk|Inbox|受信箱|Buzón|Boîte de réception|البريد الوارد|Postfach
Deck shop|Cửa hàng bài|牌组商店|牌組商店|덱 상점|डेक की दुकान|Toko dek|Tindahan ng baraha|デッキショップ|Tienda de mazos|Boutique de jeux|متجر الورق|Kartenshop
Club chat|Trò chuyện nhóm|俱乐部聊天|俱樂部聊天|클럽 채팅|क्लब चैट|Obrolan klub|Chat ng club|クラブチャット|Chat del club|Chat du club|دردشة النادي|Clubchat
Events|Sự kiện|活动|活動|이벤트|इवेंट|Acara|Mga event|イベント|Eventos|Événements|الفعاليات|Events
Collection|Bộ sưu tập|收藏|收藏|컬렉션|संग्रह|Koleksi|Koleksyon|コレクション|Colección|Collection|المجموعة|Sammlung
Arcade|Trò vui|街机|街機|아케이드|आर्केड|Arkade|Arcade|アーケード|Arcade|Arcade|ألعاب|Arcade
Bag|Túi|背包|背包|가방|बैग|Tas|Bag|バッグ|Bolsa|Sac|الحقيبة|Tasche
Custom table|Tùy chỉnh bàn|自定义牌桌|自訂牌桌|맞춤 테이블|अपनी टेबल|Meja khusus|Sariling mesa|カスタム卓|Mesa a medida|Table sur mesure|طاولة مخصصة|Eigener Tisch
Best games|Ván hay nhất|最佳对局|最佳對局|최고의 게임|बेहतरीन खेल|Game terbaik|Pinakamahusay na laro|ベストゲーム|Mejores partidas|Meilleures parties|أفضل المباريات|Beste Spiele
My club|CLB của tôi|我的俱乐部|我的俱樂部|내 클럽|मेरा क्लब|Klub saya|Club ko|マイクラブ|Mi club|Mon club|ناديّ|Mein Club
Journal|Nhật ký|日志|日誌|일지|डायरी|Jurnal|Talaan|日誌|Diario|Journal|المفكرة|Tagebuch
No match|Không khớp|没有匹配|沒有配對|맞는 카드 없음|मेल नहीं|Tidak cocok|Walang tugma|出せません|Sin coincidencia|Aucune carte|لا تطابق|Nichts passt
Tap the deck|Chạm chồng bài|点击牌堆|點選牌堆|덱을 누르세요|गड्डी पर टैप करें|Ketuk tumpukan|Pindutin ang bunutan|山札をタップ|Toca el mazo|Touchez la pioche|اضغط على الرزمة|Tippe auf den Stapel
Edit|Sửa|编辑|編輯|편집|बदलें|Ubah|I-edit|編集|Editar|Modifier|تعديل|Ändern
No club|Chưa có CLB|未加入俱乐部|未加入俱樂部|클럽 없음|कोई क्लब नहीं|Tanpa klub|Walang club|未所属|Sin club|Sans club|بلا نادٍ|Kein Club
Current league|Giải hiện tại|当前联赛|目前聯賽|현재 리그|वर्तमान लीग|Liga saat ini|Kasalukuyang liga|現在のリーグ|Liga actual|Ligue actuelle|الدوري الحالي|Aktuelle Liga
Rounds|Ván|对局|對局|라운드|राउंड|Ronde|Mga laro|ラウンド|Rondas|Manches|الجولات|Runden
Wins|Thắng|获胜|獲勝|승리|जीत|Menang|Panalo|勝利|Victorias|Victoires|الفوز|Siege
Win rate|Tỉ lệ thắng|胜率|勝率|승률|जीत दर|Rasio menang|Porsiyento|勝率|% victorias|Taux de victoire|نسبة الفوز|Siegquote
Trophies|Cúp|奖杯|獎盃|트로피|ट्रॉफ़ी|Trofi|Tropeo|トロフィー|Trofeos|Trophées|الكؤوس|Pokale
Medals|Huy chương|奖牌|獎牌|메달|पदक|Medali|Medalya|メダル|Medallas|Médailles|الميداليات|Medaillen
View journal|Xem nhật ký|查看日志|查看日誌|일지 보기|डायरी देखें|Lihat jurnal|Tingnan ang talaan|日誌を見る|Ver diario|Voir le journal|عرض المفكرة|Zum Tagebuch
Chatter|Trò chuyện|聊天|聊天|채팅|चैट|Obrolan|Chat|チャット|Chat|Discussion|المحادثات|Chat
Selected|Đã chọn|已选|已選|선택됨|चुना गया|Dipilih|Napili|選択中|Elegido|Sélectionné|محدد|Ausgewählt
Use avatar|Dùng ảnh|使用头像|使用頭像|아바타 적용|अवतार लगाएँ|Pakai avatar|Gamitin|アバター適用|Usar avatar|Utiliser|استخدم الشخصية|Avatar nutzen
Use frame|Dùng khung|使用头像框|使用頭像框|테두리 적용|फ़्रेम लगाएँ|Pakai bingkai|Gamitin|フレーム適用|Usar marco|Utiliser|استخدم الإطار|Rahmen nutzen
Use deck|Dùng bộ bài|使用牌组|使用牌組|덱 적용|डेक लगाएँ|Pakai dek|Gamitin|デッキ適用|Usar mazo|Utiliser|استخدم الرزمة|Deck nutzen
Use effect|Dùng hiệu ứng|使用特效|使用特效|효과 적용|इफ़ेक्ट लगाएँ|Pakai efek|Gamitin|演出適用|Usar efecto|Utiliser|استخدم المؤثر|Effekt nutzen
Use scene|Dùng cảnh|使用场景|使用場景|배경 적용|दृश्य लगाएँ|Pakai latar|Gamitin|背景適用|Usar fondo|Utiliser|استخدم المنظر|Kulisse nutzen
Play island deck|Chơi bài đảo|岛屿牌组|島嶼牌組|섬 덱 플레이|द्वीप डेक खेलें|Main dek pulau|Laruin ang deck|島デッキで遊ぶ|Jugar en la isla|Jouer sur l’île|العب برزمة الجزيرة|Inseldeck spielen
Proof practice|Luyện có kiểm tra|验证练习|驗證練習|검증 연습|सत्यापित अभ्यास|Latihan terverifikasi|Beripikadong ensayo|検証付き練習|Práctica verificada|Entraînement vérifié|تدريب موثّق|Geprüftes Training
Play Classic|Chơi cổ điển|玩经典模式|玩經典模式|클래식 플레이|क्लासिक खेलें|Main klasik|Klasiko|クラシックで遊ぶ|Jugar clásico|Jouer en classique|العب كلاسيكي|Klassisch spielen
Play vs bots|Chơi với bot|对战机器人|對戰機器人|봇과 대전|बॉट से खेलें|Lawan bot|Laban sa bot|ボット対戦|Jugar con bots|Jouer contre l’IA|واجه الروبوتات|Gegen Bots
Start challenge|Bắt đầu|开始挑战|開始挑戰|도전 시작|चुनौती शुरू करें|Mulai tantangan|Simulan|挑戦する|Empezar reto|Relever le défi|ابدأ التحدي|Starten
Level|Cấp|等级|等級|레벨|स्तर|Level|Antas|レベル|Nivel|Niveau|المستوى|Stufe
# trophies|# cúp|# 奖杯|# 獎盃|트로피 #개|# ट्रॉफ़ी|# trofi|# tropeo|#トロフィー|# trofeos|# trophées|# كأس|# Pokale
# avatars|# ảnh|# 头像|# 頭像|아바타 #개|# अवतार|# avatar|# avatar|#アバター|# avatares|# avatars|# شخصيات|# Avatare
# recent|# ván gần đây|最近 # 局|最近 # 局|최근 #판|हाल की #|# terbaru|# kamakailan|直近#試合|# recientes|# récents|آخر #|# zuletzt
Side by Side|Sát cánh|并肩作战|並肩作戰|나란히|साथ-साथ|Bersama|Magkatabi|協力戦|En pareja|En duo|جنبًا إلى جنب|Zu zweit
2v2 teams|Đội 2v2|双人组队|雙人組隊|2대2 팀|2v2 टीमें|Tim 2v2|2 laban sa 2|2対2|Equipos 2v2|Équipes 2v2|فريقان 2 ضد 2|2er-Teams
Open Draft|Chọn bài|公开选牌|公開選牌|패 선택|पत्ते चुनें|Pilih kartu|Pumili|手札選択|Selección|Sélection|اختيار مفتوح|Kartenwahl
Pick a hand|Chọn bộ bài|选择手牌|選擇手牌|손패 고르기|हाथ चुनें|Pilih tangan|Pumili ng baraha|手札を選ぶ|Elige mano|Choisir sa main|اختر يدك|Hand wählen
No Mercy|Không khoan nhượng|毫不留情|毫不留情|무자비|कोई रहम नहीं|Tanpa ampun|Walang awa|容赦なし|Sin piedad|Sans pitié|بلا رحمة|Gnadenlos
Skip + draw|Bỏ + rút|跳过并摸牌|跳過並抽牌|건너뛰기 + 뽑기|छोड़ें + उठाएँ|Lewat + ambil|Laktaw at bunot|スキップ＋ドロー|Salta y roba|Passe et pioche|تخطَّ واسحب|Aussetzen + ziehen
Winner|Người thắng|赢家|贏家|승자|विजेता|Pemenang|Panalo|勝者|Ganador|Le gagnant|الفائز|Sieger
Takes all|Ăn cả|通吃|通吃|독식|सब जीते|Ambil semua|Lahat sa iyo|総取り|Se lleva todo|Rafle tout|يحصد الكل|Nimmt alles
Four ways to play against bots|Bốn cách đấu với bot|四种机器人对战玩法|四種機器人對戰玩法|봇 대전 4가지|बॉट से खेलने के चार तरीके|Empat cara melawan bot|Apat na paraan laban sa bot|ボットと遊ぶ4モード|Cuatro modos contra bots|Quatre modes contre l’IA|أربعة أنماط ضد الروبوتات|Vier Modi gegen Bots
Play round #|Chơi ván #|开始第 # 局|開始第 # 局|#라운드 시작|राउंड # खेलें|Main ronde #|Laruin ang #|第#ラウンド|Jugar ronda #|Jouer la manche #|العب الجولة #|Runde # spielen
`
 const norm=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
 const copy=new Map(), patterns=[]
 for(const row of catalog.trim().split('\n')){
  const cells=row.split('|'), key=norm(cells[0])
  if(cells.length!==codes.length||cells.some(s=>!s))throw Error('Check translations for '+cells[0])
  if(key.includes('#')){
   const parts=key.split('#')
   patterns.push([parts[0],parts[1],cells])
  }else copy.set(key,cells)
 }
 let index=0
 function phrase(s){
  const key=norm(s)
  if(copy.has(key))return copy.get(key)[index]
  for(const [start,end,cells] of patterns){
   if(!key.startsWith(start)||!key.endsWith(end))continue
   const num=key.slice(start.length,key.length-end.length)
   if(/^[\d,]+$/.test(num))return cells[index].replace('#',num)
  }
  if(/[·•\n]|\s\/\s/.test(s))return s.split(/([·•\n]|\s\/\s)/).map((x,i)=>i%2?x:translate(x)).join('')
  const quiz=s.match(/^Match (red|green|blue|yellow) (\d+)(?: while you wait)?$/i)
  if(quiz)return phrase('Match')+' · '+phrase(quiz[1])+' '+quiz[2]
  const target=s.match(/^Match (red|green|blue|yellow) or (.+)$/i)
  if(target)return phrase('Match')+' · '+phrase(target[1])+' '+phrase('or')+' '+phrase(target[2])
  if(/^[✓+]\s*/.test(s)&&s.length>1)return s[0]+' '+phrase(s.slice(1).trim())
  if(s.endsWith(' ›'))return phrase(s.slice(0,-2))+' ›'
  if(s.endsWith(' ✓'))return phrase(s.slice(0,-2))+' ✓'
  if(/^\d+ of \d+$/.test(s))return s.replace(' of ',' / ')
  if(s.includes(' trophies to level '))return s.split(' trophies to level ').map((n,i)=>i?phrase('Level '+n):phrase(n+' trophies')).join(' → ')
  if(s.includes(' / 5 rounds'))return phrase(s.replace(' / 5 rounds',' of 5 rounds'))
  const affix=s.match(/^([✓✔‹›✕!★↑↓↻✦⚡✦+\s]*)(.+?)(\s+(?:×\d+|2v2|\d+|\+\d+)|[!›:…])?$/u)
  if(affix&&(affix[1]||affix[3]))return affix[1]+(copy.get(norm(affix[2]))?.[index]||affix[2])+(affix[3]||'')
  const card=s.match(/^(red|blue|yellow|green) (.+)$/i)
  if(card)return phrase(card[1])+' '+phrase(card[2])
  if(/^Back to /i.test(s))return phrase('Back')+' · '+phrase(s.slice(8))
  return s
 }
 function translate(s){
  if(!index||!s||!/[a-z]/i.test(s))return s
  return s.replace(/\S(?:[\s\S]*\S)?/,phrase)
 }
 function selector(){
  return '<label class="languagePick languageControl"><span><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20"/></svg> Language</span><select id="appLanguage" aria-label="Language" dir="auto" onchange="Lobby.setLocale(this.value)">'+codes.map((k,i)=>'<option value="'+k+'" lang="'+k+'" translate="no" '+(i===index?'selected':'')+'>'+names[k]+'</option>').join('')+'</select></label>'
 }
 // Views are rendered from templates and some update individual text nodes in place.
 // Remember the original per node to switch again without rebuilding a live table.
 const source=new WeakMap(),attrs=['aria-label','title','placeholder']
 const ignore='script,style,svg,textarea,[translate="no"],#messageSample,#lang,.feed>div,.bubble,.person strong,.crewFace,.code,.skyWatch,.skyRing,.flight,.cast,.burstFX,.skyTools svg,.standing b'
 function localize(node,attribute){
  const value=attribute?node.getAttribute(attribute):node.data
  if(!value)return
  const saved=source.get(node),pair=saved?.[attribute]
  const english=pair&&pair.shown===value?pair.english:value
  const shown=translate(english)
  if(value===shown)return
  const entries=saved||{}
  entries[attribute]={english,shown}
  source.set(node,entries)
  if(attribute)node.setAttribute(attribute,shown)
  else node.data=shown
 }
 function visit(node){
  if(node.nodeType===3){
   if(node.parentElement?.closest(ignore))return
   if(node.parentElement?.matches('.skyPlayer,.queueSeat strong')&&!/^(You|Open|Searching)$/.test(node.data)&&!source.has(node))return
   localize(node,'')
  }else if(node.nodeType===1&&!node.matches(ignore)){
   if(node.tagName==='OPTION'&&!node.hasAttribute('value'))return
   for(const attr of attrs)if(node.hasAttribute(attr))localize(node,attr)
   for(const child of node.childNodes)visit(child)
  }
 }
 const opts={childList:true,subtree:true,characterData:true,attributeFilter:attrs}
 const observer=new MutationObserver(records=>{
  observer.disconnect()
  try{
   for(const r of records){
    if(!r.target.isConnected)continue
    if(r.type==='childList'){for(const n of r.addedNodes)if(n.isConnected)visit(n)}
    else if(r.type==='characterData')visit(r.target)
    else if(!r.target.closest(ignore))localize(r.target,r.attributeName)
   }
  }finally{observer.observe(document.body,opts)}
 })
 function use(code){
  const was=index
  index=Math.max(0,codes.indexOf(code))
  document.documentElement.lang=codes[index]
  document.documentElement.dir=code==='ar'?'rtl':'ltr'
  if(index===was)return
  observer.disconnect()
  visit(document.body)
  if(index)observer.observe(document.body,opts)
 }
 return {names,quick,use,selector,translate}
})()
