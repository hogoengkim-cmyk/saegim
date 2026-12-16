/* 새김 검색 — 시안 v2 (확장 v1.0.5 기준, 정적 사이트, 프레임워크 없음)
   데이터: data/songs-index.json (곡·낱말, 언어별 표시값 미리 계산됨), data/dict.json (붙여넣기용 범용 사전, 지연 로드),
           data/hanja-ja.json · hanja-zht.json (일본 신자체 / 대만 자형)
   원칙(v1.0.5): 낱말 단위 뜻(word_gloss)이 주 표기 · 한자는 상단 보조 표기 ·
                 고유어 새김 없음 · 값이 없는 언어는 다른 언어/한글 훈으로 대신하지 않음 */
'use strict';

const EXT_URL = 'https://chromewebstore.google.com/detail/ccgkjadedllbfhdikanppgicehonplkj';
const STORE_KEY_LANG = 'saegim.search.lang';
const STORE_KEY_REQ = 'saegim.search.requests';

/* ------------------------------------------------------------------ 문구 */
const I18N = {
  en: {
    name: 'English', short: 'EN',
    tabSearch: 'Search', tabNew: 'New song',
    eyebrow: 'Saegim · K-pop Korean, decoded',
    stageTag: 'In the extension',
    h1: 'Every line, one word deeper.',
    lede: n => `Under every Korean line sits a Sino-Korean word with a meaning of its own. Saegim sets that word meaning right over the lyric. Search ${n} MVs, word by word.`,
    placeholder: 'Artist, song, or a word like 세기',
    quick: 'Try',
    principle: 'Native Korean words stay untouched. Only Sino-Korean words of two characters or more, and loanwords, get a saegim.',
    sSongs: 'songs', sWords: 'words', sArtists: 'artists', sLangs: 'languages',
    topTitle: 'Words that keep coming back',
    topSub: 'The core words Korean lyrics lean on most, and how many songs each one appears in.',
    songsTitle: 'Songs in the dictionary',
    songsSub: 'Open a song to see every core word in it, with the word meaning and the lyric line it came from.',
    allArtists: 'All',
    loadMore: 'More songs',
    wordsSection: 'Words', songsSection: 'Songs',
    resultMeta: (w, s) => `${w} ${w === 1 ? 'word' : 'words'} · ${s} ${s === 1 ? 'song' : 'songs'}`,
    songsIn: n => `${nf(n)} ${Number(n) === 1 ? 'song' : 'songs'}`,
    songsWith: (word, n) => `${nf(n)} songs use “${word}”.`,
    moreSongs: n => `Show all ${n}`,
    inSong: n => `${n} ${n === 1 ? 'word' : 'words'} in this song`,
    kindHun: 'Korean gloss', kindWord: 'word meaning', kindHan: 'kanji as written', kindOrigin: 'origin word',
    noMean: 'Not shown in English',
    watchMv: 'Watch the MV', getExt: 'Get the Chrome extension', getExtShort: 'Get Saegim for Chrome',
    crumbHome: 'All songs',
    note: 'One lyric line per word, so you can hear it in its place. Full lyrics are not reproduced.',
    translated: 'translated lyrics',
    noResTitle: 'Nothing matched yet',
    noResSub: 'Try an artist, a song, or a Korean word. Or paste the lyrics of a song we do not have.',
    emptySongTitle: 'This song is not in the dictionary yet',
    emptySongSub: 'Paste a line or two of its lyrics and see which words we can pull out.',
    newEyebrow: 'For a song we do not have yet',
    newH1: 'Paste a few lines.',
    newLede: 'Not every song is in the dictionary. Paste a Korean lyric line or two and we will pull out the Sino-Korean words, each with its word meaning. Native Korean words stay as they are.',
    pastePlaceholder: '몇 세기 후에도 반드시…\nPaste Korean lyrics here. One or two lines is enough.',
    extract: 'Find the words',
    hint: 'Nothing leaves your browser.',
    foundTitle: 'Core words found',
    foundMeta: n => `${n} ${n === 1 ? 'word' : 'words'} in your lines`,
    noFound: 'No Sino-Korean word in those lines',
    noFoundSub: 'Try a chorus: words like 영원, 순간, 세상, 기억 are everywhere in K-pop.',
    reqTitle: 'Want this song added?',
    reqSub: 'Tell us the title. Requests decide which songs we build next.',
    songField: 'Song title', artistField: 'Artist (optional)',
    reqBtn: 'Request this song',
    reqDoneTitle: 'Request received',
    reqDone: 'Thank you. It is counted toward the next dictionary build. When the song is in, the MV gets its saegim too.',
    demoNote: 'Demo build: this request is saved in your browser, not sent yet.',
    yourReqs: 'Your requests',
    copy: 'Copy link', copied: 'Link copied',
    close: 'Close',
    loading: 'Loading the dictionary…',
    footLine: 'Korean word meanings, set on the line. Built for K-pop fans who want the word, not the pause.'
  },
  ko: {
    name: '한국어', short: 'KO',
    tabSearch: '곡 찾기', tabNew: '새 곡',
    eyebrow: '새김 · K팝 한국어를 새기다',
    stageTag: '확장 프로그램에서',
    h1: 'K팝 한 줄, 한 낱말 더 깊이.',
    lede: n => `한국어 가사 줄 아래에는 저마다 뜻을 가진 한자어가 숨어 있습니다. 새김자막은 그 낱말의 뜻을 자막 위에 얹습니다. ${n}곡을 낱말 단위로 찾아보세요.`,
    placeholder: '아티스트, 곡명, 또는 ‘세기’ 같은 낱말',
    quick: '예시',
    principle: '고유어에는 새김을 붙이지 않습니다. 뜻을 가진 두 글자 이상의 한자어, 그리고 외래어에만 붙습니다.',
    sSongs: '곡', sWords: '낱말', sArtists: '아티스트', sLangs: '언어',
    topTitle: '자꾸 돌아오는 낱말',
    topSub: '한국어 가사가 가장 많이 기대는 핵심어와, 그 낱말이 나오는 곡 수입니다.',
    songsTitle: '사전에 담긴 곡',
    songsSub: '곡을 열면 핵심어와 낱말 뜻, 그 낱말이 나온 가사 한 줄이 함께 보입니다.',
    allArtists: '전체',
    loadMore: '곡 더 보기',
    wordsSection: '낱말', songsSection: '곡',
    resultMeta: (w, s) => `낱말 ${w}개 · 곡 ${s}개`,
    songsIn: n => `${n}곡`,
    songsWith: (word, n) => `‘${word}’이(가) 나오는 곡 ${nf(n)}개.`,
    moreSongs: n => `${n}곡 모두 보기`,
    inSong: n => `이 곡의 핵심어 ${n}개`,
    kindHun: '훈음', kindWord: '낱말 뜻', kindHan: '한자 그대로', kindOrigin: '원어',
    noMean: '표시할 새김 없음',
    watchMv: 'MV 보기', getExt: '크롬 확장 설치', getExtShort: '크롬에서 새김 설치',
    crumbHome: '전체 곡',
    note: '낱말마다 가사 한 줄만 보여 줍니다. 낱말이 놓인 자리를 들을 수 있도록. 전문 가사는 싣지 않습니다.',
    translated: '번역 가사',
    noResTitle: '아직 맞는 게 없습니다',
    noResSub: '아티스트, 곡명, 한국어 낱말로 다시 찾아보세요. 사전에 없는 곡이면 가사를 붙여넣어 보세요.',
    emptySongTitle: '아직 사전에 없는 곡입니다',
    emptySongSub: '가사를 한두 줄 붙여넣으면 어떤 낱말을 끌어낼 수 있는지 보여 드립니다.',
    newEyebrow: '아직 사전에 없는 곡이라면',
    newH1: '가사를 붙여넣어 보세요.',
    newLede: '모든 곡이 사전에 있지는 않습니다. 한국어 가사를 한두 줄 붙여넣으면 한자어를 끌어내 낱말 뜻과 함께 보여 드립니다. 고유어는 그대로 둡니다.',
    pastePlaceholder: '몇 세기 후에도 반드시…\n여기에 한국어 가사를 붙여넣으세요. 한두 줄이면 충분합니다.',
    extract: '낱말 찾기',
    hint: '아무것도 전송되지 않습니다.',
    foundTitle: '끌어낸 핵심어',
    foundMeta: n => `가사에서 찾은 낱말 ${n}개`,
    noFound: '이 줄에서는 한자어를 찾지 못했습니다',
    noFoundSub: '후렴을 붙여 보세요. 영원, 순간, 세상, 기억 같은 낱말은 K팝 어디에나 있습니다.',
    reqTitle: '이 곡을 사전에 올릴까요?',
    reqSub: '곡명을 알려 주세요. 요청이 다음 사전 작업 순서를 정합니다.',
    songField: '곡명', artistField: '아티스트 (선택)',
    reqBtn: '이 곡 요청하기',
    reqDoneTitle: '요청을 받았습니다',
    reqDone: '고맙습니다. 다음 사전 작업에 반영합니다. 곡이 들어오면 그 MV에도 새김이 붙습니다.',
    demoNote: '시안 빌드: 이 요청은 브라우저에만 저장되고 아직 전송되지 않습니다.',
    yourReqs: '내 요청',
    copy: '링크 복사', copied: '링크를 복사했습니다',
    close: '닫기',
    loading: '사전을 불러오는 중…',
    footLine: '한국어 낱말 뜻을 자막 줄 위에. 멈추지 않고 보는 K팝 팬을 위해.'
  },
  ja: {
    name: '日本語', short: 'JA',
    tabSearch: '曲を探す', tabNew: '新しい曲',
    eyebrow: 'SAEGIM · K-POPの韓国語を読み解く',
    stageTag: '拡張機能では',
    h1: 'K-POPの一行を、もっと深く。',
    lede: n => `韓国語の歌詞の一行ごとに、それぞれの意味を持つ漢字語が隠れています。Saegim はその単語の意味を字幕に載せます。${n}曲を単語単位で検索できます。`,
    placeholder: 'アーティスト、曲名、「세기」のような単語',
    quick: '例',
    principle: '固有語には새김を付けません。意味を持つ2文字以上の漢字語と外来語だけに付きます。',
    sSongs: '曲', sWords: '単語', sArtists: 'アーティスト', sLangs: '言語',
    topTitle: '何度も戻ってくる単語',
    topSub: '韓国語の歌詞が最も頼る核心語と、それが登場する曲数です。',
    songsTitle: '辞書に入っている曲',
    songsSub: '曲を開くと、核心語と単語の意味、その語が出てくる歌詞の一行が並びます。',
    allArtists: 'すべて',
    loadMore: 'もっと見る',
    wordsSection: '単語', songsSection: '曲',
    resultMeta: (w, s) => `単語${w}語 · 曲${s}曲`,
    songsIn: n => `${n}曲`,
    songsWith: (word, n) => `「${word}」が出てくる曲${nf(n)}曲。`,
    moreSongs: n => `${n}曲すべて見る`,
    inSong: n => `この曲の単語${n}語`,
    kindHun: '訓音', kindWord: '単語の意味', kindHan: '漢字のまま', kindOrigin: '原語',
    noMean: '日本語では表示なし',
    watchMv: 'MVを見る', getExt: '拡張機能を入れる', getExtShort: 'ChromeでSaegimを入れる',
    crumbHome: '曲一覧',
    note: '単語ごとに歌詞一行だけを載せています。その語の置かれた場所を聴けるように。歌詞全文は載せません。',
    translated: '翻訳歌詞',
    noResTitle: 'まだ見つかりません',
    noResSub: 'アーティスト、曲名、韓国語の単語で探し直してください。辞書にない曲なら歌詞を貼り付けてみてください。',
    emptySongTitle: 'まだ辞書にない曲です',
    emptySongSub: '歌詞を一行か二行貼り付けると、どの単語を取り出せるか分かります。',
    newEyebrow: 'まだ辞書にない曲なら',
    newH1: '歌詞を貼り付けてください。',
    newLede: 'すべての曲が辞書にあるわけではありません。韓国語の歌詞を一行か二行貼り付けると、漢字語を取り出して単語ごとの意味とともに示します。固有語はそのままです。',
    pastePlaceholder: '몇 세기 후에도 반드시…\nここに韓国語の歌詞を貼り付けてください。一行か二行で十分です。',
    extract: '単語を見つける',
    hint: '何も送信されません。',
    foundTitle: '見つかった核心語',
    foundMeta: n => `歌詞から見つかった単語${n}語`,
    noFound: 'この行からは漢字語が見つかりませんでした',
    noFoundSub: 'サビを貼ってみてください。영원、순간、세상、기억 のような語はK-POPのどこにでもあります。',
    reqTitle: 'この曲を辞書に入れますか？',
    reqSub: '曲名を教えてください。リクエストが次の辞書作業の順番を決めます。',
    songField: '曲名', artistField: 'アーティスト（任意）',
    reqBtn: 'この曲をリクエスト',
    reqDoneTitle: 'リクエストを受け取りました',
    reqDone: 'ありがとうございます。次の辞書作業に数えます。曲が入れば、そのMVにも새김が付きます。',
    demoNote: 'デモ版：このリクエストはブラウザにだけ保存され、まだ送信されません。',
    yourReqs: 'あなたのリクエスト',
    copy: 'リンクをコピー', copied: 'リンクをコピーしました',
    close: '閉じる',
    loading: '辞書を読み込み中…',
    footLine: '韓国語の単語の意味を字幕の上に。止めずに見るK-POPファンのために。'
  },
  zht: {
    name: '繁體中文', short: 'ZH',
    tabSearch: '找歌', tabNew: '新歌',
    eyebrow: 'SAEGIM · 讀懂 K-pop 裡的韓文',
    stageTag: '擴充功能裡',
    h1: '每一句 K-pop，都多懂一個詞。',
    lede: n => `每一句韓文歌詞底下，都藏著一個有自己意思的漢字詞。Saegim 把這個詞義放上字幕。${n} 首歌，逐詞搜尋。`,
    placeholder: '藝人、歌名，或像「세기」這樣的詞',
    quick: '試試',
    principle: '固有語不加註。只有兩字以上、帶意義的漢字詞和外來語才加새김。',
    sSongs: '首歌', sWords: '個詞', sArtists: '位藝人', sLangs: '種語言',
    topTitle: '一再回來的詞',
    topSub: '韓文歌詞最依賴的核心詞，以及每個詞出現在幾首歌裡。',
    songsTitle: '字典裡的歌',
    songsSub: '打開一首歌，就能看到每個核心詞、詞義和它出處的那一句歌詞。',
    allArtists: '全部',
    loadMore: '更多歌曲',
    wordsSection: '詞', songsSection: '歌曲',
    resultMeta: (w, s) => `${w} 個詞 · ${s} 首歌`,
    songsIn: n => `${n} 首`,
    songsWith: (word, n) => `${nf(n)} 首歌裡有「${word}」。`,
    moreSongs: n => `看全部 ${n} 首`,
    inSong: n => `這首歌的 ${n} 個詞`,
    kindHun: '音義', kindWord: '詞義', kindHan: '漢字原文', kindOrigin: '原詞',
    noMean: '中文不顯示',
    watchMv: '看 MV', getExt: '安裝 Chrome 擴充功能', getExtShort: '在 Chrome 安裝 Saegim',
    crumbHome: '所有歌曲',
    note: '每個詞只放一句歌詞，讓你能在原位聽見它。不重製完整歌詞。',
    translated: '翻譯歌詞',
    noResTitle: '還沒找到',
    noResSub: '換個藝人、歌名或韓文詞試試。字典裡沒有的歌，可以把歌詞貼進來。',
    emptySongTitle: '這首歌還不在字典裡',
    emptySongSub: '貼上一兩句歌詞，看看我們能抓出哪些詞。',
    newEyebrow: '寫給字典裡還沒有的歌',
    newH1: '貼上幾句歌詞。',
    newLede: '不是每首歌都在字典裡。貼上一兩句韓文歌詞，我們會抓出其中的漢字詞，連每個詞的意思一起給你。固有語保持原樣。',
    pastePlaceholder: '몇 세기 후에도 반드시…\n在這裡貼上韓文歌詞。一兩句就夠。',
    extract: '找出詞',
    hint: '不會送出任何內容。',
    foundTitle: '抓到的核心詞',
    foundMeta: n => `在你的歌詞裡找到 ${n} 個詞`,
    noFound: '這幾句裡沒有漢字詞',
    noFoundSub: '試試副歌：영원、순간、세상、기억 這些詞在 K-pop 裡到處都是。',
    reqTitle: '想把這首歌加進來？',
    reqSub: '告訴我們歌名。請求會決定下一批要做哪首歌。',
    songField: '歌名', artistField: '藝人（選填）',
    reqBtn: '請求這首歌',
    reqDoneTitle: '已收到請求',
    reqDone: '謝謝。這會計入下一批字典工作。歌一進來，那支 MV 也會有새김。',
    demoNote: '示範版：這個請求只存在你的瀏覽器，還沒送出。',
    yourReqs: '你的請求',
    copy: '複製連結', copied: '已複製連結',
    close: '關閉',
    loading: '正在載入字典…',
    footLine: '把韓文詞義放上字幕。給不想暫停的 K-pop 粉絲。'
  },
  vi: {
    name: 'Tiếng Việt', short: 'VI',
    tabSearch: 'Tìm bài', tabNew: 'Bài mới',
    eyebrow: 'SAEGIM · GIẢI MÃ TIẾNG HÀN K-POP',
    stageTag: 'Trong tiện ích',
    h1: 'Mỗi câu K-pop, sâu hơn một từ.',
    lede: n => `Dưới mỗi câu tiếng Hàn là một từ Hán Hàn mang nghĩa riêng. Saegim đưa nghĩa của từ đó lên phụ đề. Tra ${n} bài, từng từ một.`,
    placeholder: 'Nghệ sĩ, tên bài, hoặc một từ như 세기',
    quick: 'Thử',
    principle: 'Từ thuần Hàn giữ nguyên. Chỉ từ Hán Hàn từ hai chữ trở lên và từ ngoại lai mới được chú nghĩa.',
    sSongs: 'bài hát', sWords: 'từ', sArtists: 'nghệ sĩ', sLangs: 'ngôn ngữ',
    topTitle: 'Những từ cứ quay lại',
    topSub: 'Các từ cốt lõi mà lời K-pop dựa vào nhiều nhất, và số bài có từ đó.',
    songsTitle: 'Bài hát trong từ điển',
    songsSub: 'Mở một bài để xem từng từ cốt lõi, nghĩa của từ và câu hát chứa nó.',
    allArtists: 'Tất cả',
    loadMore: 'Thêm bài',
    wordsSection: 'Từ', songsSection: 'Bài hát',
    resultMeta: (w, s) => `${w} từ · ${s} bài`,
    songsIn: n => `${n} bài`,
    songsWith: (word, n) => `${nf(n)} bài có “${word}”.`,
    moreSongs: n => `Xem cả ${n} bài`,
    inSong: n => `${n} từ trong bài này`,
    kindHun: 'âm nghĩa', kindWord: 'nghĩa của từ', kindHan: 'chữ Hán nguyên dạng', kindOrigin: 'từ gốc',
    noMean: 'Không hiển thị bằng tiếng Việt',
    watchMv: 'Xem MV', getExt: 'Cài tiện ích Chrome', getExtShort: 'Cài Saegim trên Chrome',
    crumbHome: 'Tất cả bài',
    note: 'Mỗi từ chỉ kèm một câu hát, để bạn nghe được nó đúng chỗ. Không đăng lại toàn bộ lời.',
    translated: 'lời dịch',
    noResTitle: 'Chưa tìm thấy',
    noResSub: 'Thử nghệ sĩ, tên bài hoặc một từ tiếng Hàn. Hoặc dán lời của bài chưa có.',
    emptySongTitle: 'Bài này chưa có trong từ điển',
    emptySongSub: 'Dán một hai câu lời bài hát để xem chúng tôi rút ra được từ nào.',
    newEyebrow: 'Dành cho bài chưa có trong từ điển',
    newH1: 'Dán vài câu lời.',
    newLede: 'Không phải bài nào cũng có trong từ điển. Dán một hai câu tiếng Hàn, chúng tôi sẽ rút ra các từ Hán Hàn kèm nghĩa của từng từ. Từ thuần Hàn giữ nguyên.',
    pastePlaceholder: '몇 세기 후에도 반드시…\nDán lời tiếng Hàn ở đây. Một hai câu là đủ.',
    extract: 'Tìm các từ',
    hint: 'Không có gì rời khỏi trình duyệt.',
    foundTitle: 'Từ cốt lõi tìm được',
    foundMeta: n => `${n} từ trong lời bạn dán`,
    noFound: 'Không có từ Hán Hàn trong mấy câu này',
    noFoundSub: 'Thử phần điệp khúc: 영원, 순간, 세상, 기억 có ở khắp K-pop.',
    reqTitle: 'Muốn thêm bài này?',
    reqSub: 'Cho chúng tôi tên bài. Yêu cầu quyết định bài nào làm tiếp.',
    songField: 'Tên bài', artistField: 'Nghệ sĩ (không bắt buộc)',
    reqBtn: 'Yêu cầu bài này',
    reqDoneTitle: 'Đã nhận yêu cầu',
    reqDone: 'Cảm ơn bạn. Yêu cầu được tính cho lần làm từ điển tới. Khi bài vào, MV đó cũng có saegim.',
    demoNote: 'Bản demo: yêu cầu chỉ lưu trong trình duyệt của bạn, chưa được gửi đi.',
    yourReqs: 'Yêu cầu của bạn',
    copy: 'Sao chép liên kết', copied: 'Đã sao chép liên kết',
    close: 'Đóng',
    loading: 'Đang tải từ điển…',
    footLine: 'Nghĩa tiếng Hàn ngay trên phụ đề. Cho người xem K-pop không muốn dừng lại.'
  },
  es: {
    name: 'Español', short: 'ES',
    tabSearch: 'Buscar', tabNew: 'Canción nueva',
    eyebrow: 'Saegim · coreano de K-pop, descifrado',
    stageTag: 'En la extensión',
    h1: 'Cada línea, una palabra más profunda.',
    lede: n => `Bajo cada línea en coreano hay una palabra sino-coreana con significado propio. Saegim pone el significado de esa palabra sobre la letra. Busca entre ${n} videos, palabra por palabra.`,
    placeholder: 'Artista, canción o una palabra como 세기',
    quick: 'Prueba',
    principle: 'Las palabras nativas no se tocan. Solo las palabras sino-coreanas de dos caracteres o más, y los préstamos, reciben un saegim.',
    sSongs: 'canciones', sWords: 'palabras', sArtists: 'artistas', sLangs: 'idiomas',
    topTitle: 'Palabras que siempre vuelven',
    topSub: 'Las palabras clave en las que más se apoyan las letras coreanas y en cuántas canciones aparece cada una.',
    songsTitle: 'Canciones en el diccionario',
    songsSub: 'Abre una canción para ver cada palabra clave, su significado y la línea de la letra de donde sale.',
    allArtists: 'Todas',
    loadMore: 'Más canciones',
    wordsSection: 'Palabras', songsSection: 'Canciones',
    resultMeta: (w, s) => `${w} ${w === 1 ? 'palabra' : 'palabras'} · ${s} ${s === 1 ? 'canción' : 'canciones'}`,
    songsIn: n => `${nf(n)} ${Number(n) === 1 ? 'canción' : 'canciones'}`,
    songsWith: (word, n) => `${nf(n)} canciones usan «${word}».`,
    moreSongs: n => `Ver las ${n}`,
    inSong: n => `${n} ${n === 1 ? 'palabra' : 'palabras'} en esta canción`,
    kindHun: 'hun-eum', kindWord: 'significado de la palabra', kindHan: 'hanja tal cual', kindOrigin: 'palabra original',
    noMean: 'No se muestra en español',
    watchMv: 'Ver el MV', getExt: 'Instalar la extensión de Chrome', getExtShort: 'Instalar Saegim en Chrome',
    crumbHome: 'Todas las canciones',
    note: 'Una línea de letra por palabra, para que la oigas en su sitio. No reproducimos la letra completa.',
    translated: 'letra traducida',
    noResTitle: 'Todavía no hay coincidencias',
    noResSub: 'Prueba con un artista, una canción o una palabra coreana. O pega la letra de una canción que no tengamos.',
    emptySongTitle: 'Esta canción aún no está en el diccionario',
    emptySongSub: 'Pega una o dos líneas de su letra y verás qué palabras podemos sacar.',
    newEyebrow: 'Para una canción que aún no tenemos',
    newH1: 'Pega unas líneas.',
    newLede: 'No todas las canciones están en el diccionario. Pega una o dos líneas de letra en coreano y sacaremos las palabras sino-coreanas con el significado de cada una. Las palabras nativas se quedan tal cual.',
    pastePlaceholder: '몇 세기 후에도 반드시…\nPega aquí la letra en coreano. Con una o dos líneas basta.',
    extract: 'Encontrar las palabras',
    hint: 'Nada sale de tu navegador.',
    foundTitle: 'Palabras clave encontradas',
    foundMeta: n => `${n} ${n === 1 ? 'palabra' : 'palabras'} en tus líneas`,
    noFound: 'No hay palabras sino-coreanas en esas líneas',
    noFoundSub: 'Prueba con el estribillo: palabras como 영원, 순간, 세상, 기억 están por todo el K-pop.',
    reqTitle: '¿Quieres añadir esta canción?',
    reqSub: 'Dinos el título. Las peticiones deciden qué canciones hacemos después.',
    songField: 'Título de la canción', artistField: 'Artista (opcional)',
    reqBtn: 'Pedir esta canción',
    reqDoneTitle: 'Petición recibida',
    reqDone: 'Gracias. Cuenta para la próxima tanda del diccionario. Cuando entre la canción, su MV también tendrá saegim.',
    demoNote: 'Versión de demostración: esta petición se guarda en tu navegador y aún no se envía.',
    yourReqs: 'Tus peticiones',
    copy: 'Copiar enlace', copied: 'Enlace copiado',
    close: 'Cerrar',
    loading: 'Cargando el diccionario…',
    footLine: 'Significados en coreano, sobre la línea. Para fans del K-pop que quieren la palabra, no la pausa.'
  },
  fr: {
    name: 'Français', short: 'FR',
    tabSearch: 'Rechercher', tabNew: 'Nouvelle chanson',
    eyebrow: 'Saegim · le coréen K-pop, décodé',
    stageTag: 'Dans l’extension',
    h1: 'Chaque ligne, un mot plus loin.',
    lede: n => `Sous chaque ligne en coréen se cache un mot sino-coréen qui a son propre sens. Saegim pose le sens de ce mot au-dessus des paroles. Cherchez parmi ${n} clips, mot par mot.`,
    placeholder: 'Artiste, chanson ou un mot comme 세기',
    quick: 'Essayez',
    principle: 'Les mots d’origine coréenne restent intacts. Seuls les mots sino-coréens de deux caractères ou plus, et les emprunts, reçoivent un saegim.',
    sSongs: 'chansons', sWords: 'mots', sArtists: 'artistes', sLangs: 'langues',
    topTitle: 'Les mots qui reviennent',
    topSub: 'Les mots clés sur lesquels les paroles coréennes s’appuient le plus, et le nombre de chansons où chacun apparaît.',
    songsTitle: 'Chansons dans le dictionnaire',
    songsSub: 'Ouvrez une chanson pour voir chaque mot clé, son sens et la ligne de paroles dont il vient.',
    allArtists: 'Toutes',
    loadMore: 'Plus de chansons',
    wordsSection: 'Mots', songsSection: 'Chansons',
    resultMeta: (w, s) => `${w} ${w === 1 ? 'mot' : 'mots'} · ${s} ${s === 1 ? 'chanson' : 'chansons'}`,
    songsIn: n => `${nf(n)} ${Number(n) === 1 ? 'chanson' : 'chansons'}`,
    songsWith: (word, n) => `${nf(n)} chansons emploient « ${word} ».`,
    moreSongs: n => `Voir les ${n}`,
    inSong: n => `${n} ${n === 1 ? 'mot' : 'mots'} dans cette chanson`,
    kindHun: 'hun-eum', kindWord: 'sens du mot', kindHan: 'hanja tel quel', kindOrigin: 'mot d’origine',
    noMean: 'Non affiché en français',
    watchMv: 'Voir le clip', getExt: 'Installer l’extension Chrome', getExtShort: 'Installer Saegim sur Chrome',
    crumbHome: 'Toutes les chansons',
    note: 'Une ligne de paroles par mot, pour l’entendre à sa place. Les paroles complètes ne sont pas reproduites.',
    translated: 'paroles traduites',
    noResTitle: 'Aucun résultat pour l’instant',
    noResSub: 'Essayez un artiste, une chanson ou un mot coréen. Ou collez les paroles d’une chanson que nous n’avons pas.',
    emptySongTitle: 'Cette chanson n’est pas encore dans le dictionnaire',
    emptySongSub: 'Collez une ou deux lignes de ses paroles pour voir quels mots nous pouvons en tirer.',
    newEyebrow: 'Pour une chanson que nous n’avons pas encore',
    newH1: 'Collez quelques lignes.',
    newLede: 'Toutes les chansons ne sont pas dans le dictionnaire. Collez une ou deux lignes de paroles en coréen et nous en sortirons les mots sino-coréens, avec le sens de chacun. Les mots d’origine coréenne restent tels quels.',
    pastePlaceholder: '몇 세기 후에도 반드시…\nCollez ici des paroles en coréen. Une ou deux lignes suffisent.',
    extract: 'Trouver les mots',
    hint: 'Rien ne quitte votre navigateur.',
    foundTitle: 'Mots clés trouvés',
    foundMeta: n => `${n} ${n === 1 ? 'mot' : 'mots'} dans vos lignes`,
    noFound: 'Pas de mot sino-coréen dans ces lignes',
    noFoundSub: 'Essayez le refrain : des mots comme 영원, 순간, 세상, 기억 sont partout dans le K-pop.',
    reqTitle: 'Ajouter cette chanson ?',
    reqSub: 'Donnez-nous le titre. Les demandes décident des prochaines chansons.',
    songField: 'Titre de la chanson', artistField: 'Artiste (facultatif)',
    reqBtn: 'Demander cette chanson',
    reqDoneTitle: 'Demande reçue',
    reqDone: 'Merci. Elle compte pour la prochaine série du dictionnaire. Quand la chanson entre, son clip aura son saegim.',
    demoNote: 'Version de démonstration : cette demande reste dans votre navigateur, elle n’est pas encore envoyée.',
    yourReqs: 'Vos demandes',
    copy: 'Copier le lien', copied: 'Lien copié',
    close: 'Fermer',
    loading: 'Chargement du dictionnaire…',
    footLine: 'Des sens en coréen, posés sur la ligne. Pour les fans de K-pop qui veulent le mot, pas la pause.'
  }
};

const LOCALES = { en: 'en-US', ko: 'ko-KR', ja: 'ja-JP', zht: 'zh-Hant-TW', vi: 'vi-VN', es: 'es-ES', fr: 'fr-FR' };
const HTML_LANG = { en: 'en', ko: 'ko', ja: 'ja', zht: 'zh-Hant', vi: 'vi', es: 'es', fr: 'fr' };
const LANG_ORDER = ['en', 'ko', 'ja', 'zht', 'vi', 'es', 'fr'];

/* ------------------------------------------------------------------ 상태 */
const state = {
  songs: [], byId: new Map(), wordMap: new Map(), topWords: [], artists: [],
  counts: {}, lang: 'en', q: '', v: '', w: '', tab: 'search', artist: '',
  shown: 24, wordLimit: 24, songLimit: 24,
  ja: {}, zht: {}, dict: null, dictLoading: null,
  featured: null, extract: null, reqOpen: false
};

const $ = sel => document.querySelector(sel);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const T = k => (I18N[state.lang] || I18N.en)[k];
const nf = n => new Intl.NumberFormat(LOCALES[state.lang] || 'en-US').format(n);
const isHanja = s => !!s && /^[\u4e00-\u9fff]+$/.test(s);
const norm = s => (s || '').toLowerCase().normalize('NFC').trim();

function dateLabel(d) {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return '';
  const [y, m, day] = d.split('-').map(Number);
  try {
    return new Intl.DateTimeFormat(LOCALES[state.lang] || 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
      .format(new Date(Date.UTC(y, m - 1, day)));
  } catch (e) { return d; }
}
const thumb = (id, size) => `https://i.ytimg.com/vi/${id}/${size}.jpg`;
const mvUrl = id => `https://www.youtube.com/watch?v=${id}`;

/* ------------------------------------------------------------------ 데이터 */
async function loadData() {
  const [idx, ja, zht] = await Promise.all([
    fetch('data/songs-index.json').then(r => { if (!r.ok) throw new Error('index ' + r.status); return r.json(); }),
    fetch('data/hanja-ja.json').then(r => r.ok ? r.json() : {}).catch(() => ({})),
    fetch('data/hanja-zht.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
  ]);
  state.ja = ja; state.zht = zht;
  state.counts = idx.counts;
  state.topWords = idx.topWords || [];
  state.songs = idx.songs.map(row => ({
    v: row[0], a: row[1], t: row[2], r: row[3], o: row[4], rt: row[6] || '',
    words: row[5].map(w => ({ text: w[0], label: w[1], ko: w[2], ctx: w[3], en: w[4], vi: w[5], es: w[6], fr: w[7] })),
    search: norm(`${row[1]} ${row[2]} ${row[6] || ''}`)
  }));
  const LANGS = ['ko', 'en', 'vi', 'es', 'fr'];
  state.songs.forEach(s => {
    state.byId.set(s.v, s);
    s.words.forEach(wd => {
      let e = state.wordMap.get(wd.text);
      if (!e) {
        e = {
          text: wd.text, label: '', ko: '', en: '', vi: '', es: '', fr: '', songs: [],
          _labels: new Map(), _vals: { ko: new Map(), en: new Map(), vi: new Map(), es: new Map(), fr: new Map() }
        };
        state.wordMap.set(wd.text, e);
      }
      if (!e.songs.includes(s.v)) e.songs.push(s.v);
      e._labels.set(wd.label, (e._labels.get(wd.label) || 0) + 1);
      for (const l of LANGS) if (wd[l]) e._vals[l].set(wd[l], (e._vals[l].get(wd[l]) || 0) + 1);
    });
  });
  const mode = m => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] || '';
  for (const e of state.wordMap.values()) {
    e.label = mode(e._labels);
    for (const l of LANGS) e[l] = mode(e._vals[l]);
    delete e._labels; delete e._vals;
  }
  const artistSet = new Map();
  state.songs.forEach(s => artistSet.set(s.a, (artistSet.get(s.a) || 0) + 1));
  state.artists = [...artistSet.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  // 홈 히어로 목업: 확장이 실제로 붙인 자막(낱말 단위 뜻)을 그대로 보여 준다(시안 큐레이션).
  state.featured = state.byId.get('phuiiNCxRMg') || state.songs[0];
  state.heroPick = {};
}

async function ensureDict() {
  if (state.dict) return state.dict;
  if (!state.dictLoading) {
    state.dictLoading = fetch('data/dict.json')
      .then(r => { if (!r.ok) throw new Error('dict ' + r.status); return r.json(); })
      .then(d => { state.dict = d; return d; })
      .catch(e => { state.dictLoading = null; throw e; });
  }
  return state.dictLoading;
}

/* ------------------------------------------------------------------ 언어별 표시 (v1.0.5 규칙) */
function rawLabel(w) { return w.label || w.hanja || ''; }
function isRomanWord(w) { const l = rawLabel(w); return !!l && !isHanja(l); }
function displayLabel(w) {
  const l = rawLabel(w);
  if (!isHanja(l)) return l;
  if (state.lang === 'ja') return [...l].map(c => state.ja[c] || c).join('');
  if (state.lang === 'zht') return [...l].map(c => state.zht[c] || c).join('');
  return l;
}
/* 낱말 단위 뜻(주 표기). ja/zht 는 한자 그대로가 새김이라 상단 라벨로만 보여 주고 여기선 비운다. */
function wordMeaning(w) {
  if (isRomanWord(w)) return '';
  if (state.lang === 'ja' || state.lang === 'zht') return '';
  return w[state.lang] || '';
}
function kindLabel(w) {
  if (isRomanWord(w)) return T('kindOrigin');
  if (state.lang === 'ja' || state.lang === 'zht') return T('kindHan');
  if (state.lang === 'ko') return wordMeaning(w) ? T('kindHun') : '';
  return wordMeaning(w) ? T('kindWord') : '';
}
function markedCtx(ctx, word) {
  const safe = esc(ctx);
  if (!word) return safe;
  const i = ctx.indexOf(word);
  if (i < 0) return safe;
  return esc(ctx.slice(0, i)) + '<mark>' + esc(word) + '</mark>' + esc(ctx.slice(i + word.length));
}

/* ------------------------------------------------------------------ 부분 HTML */
function meanHTML(w) {
  const mean = wordMeaning(w);
  if (mean) return `<p class="mean">${esc(mean)}</p>`;
  if (isRomanWord(w)) return '';
  if (state.lang === 'ja' || state.lang === 'zht') return '';
  return `<p class="mean none">${esc(T('noMean'))}</p>`;
}

function wordCardHTML(w) {
  const kind = kindLabel(w);
  return `<article class="wcard">
    <div class="wcard-top">
      <span class="hanja${isHanja(rawLabel(w)) ? '' : ' latin'}">${esc(displayLabel(w))}</span>
      ${kind ? `<span class="kind">${esc(kind)}</span>` : ''}
    </div>
    <span class="ko">${esc(w.text)}</span>
    ${meanHTML(w)}
    ${w.ctx ? `<p class="ctx">“${markedCtx(w.ctx, w.text)}”</p>` : ''}
  </article>`;
}

function songCardHTML(s, occur) {
  let wm = '';
  if (occur) {
    const lab = displayLabel(occur);
    const m = isRomanWord(occur) || state.lang === 'ja' || state.lang === 'zht' ? '' : (occur[state.lang] || '');
    wm = `<span class="wm">${esc(lab)}${m ? ' ' + esc(m) : ''}</span>`;
  }
  return `<a class="song-card" href="?v=${encodeURIComponent(s.v)}" data-link aria-label="${esc(s.a)} · ${esc(s.t)}">
    <div class="thumb">
      <span class="fallback" aria-hidden="true">새</span>
      <img data-vid="${s.v}" data-stage="mq" src="${thumb(s.v, 'mqdefault')}" alt="" loading="lazy" decoding="async">
      <span class="badge">${s.words.length}</span>
    </div>
    <div class="meta">
      <span class="ar">${esc(s.a)}</span>
      <span class="ti">${esc(s.t)}</span>
      ${wm}
      ${s.o === 'translation' ? `<span class="flag">${esc(T('translated'))}</span>` : ''}
    </div>
  </a>`;
}

function miniSongHTML(s) {
  return `<a class="mini-song" href="?v=${encodeURIComponent(s.v)}" data-link>
    <img data-vid="${s.v}" data-stage="mq" src="${thumb(s.v, 'mqdefault')}" alt="" loading="lazy">
    <span class="txt"><span class="t">${esc(s.t)}</span><span class="a">${esc(s.a)}</span></span>
  </a>`;
}

function wordResultCardHTML(w, showAll = true) {
  const kind = kindLabel(w);
  const list = w.songs.map(id => state.byId.get(id)).filter(Boolean);
  const shown = list.slice(0, 3);
  return `<article class="wcard" data-word="${esc(w.text)}">
    <div class="wcard-top">
      <span class="hanja${isHanja(rawLabel(w)) ? '' : ' latin'}">${esc(displayLabel(w))}</span>
      <span class="count-pill">${esc(T('songsIn')(nf(list.length)))}</span>
    </div>
    <span class="ko">${esc(w.text)}</span>
    ${meanHTML(w)}
    ${kind ? `<p class="hint kindline">${esc(kind)}</p>` : ''}
    <div class="used">
      ${shown.map(miniSongHTML).join('')}
      ${showAll && list.length > 3 ? `<button class="linkmore" data-wordpage="${esc(w.text)}">${esc(T('moreSongs')(nf(list.length)))} →</button>` : ''}
    </div>
  </article>`;
}

function tabsHTML() {
  return `<nav class="tabs" aria-label="View">
    <a href="./" data-link ${state.tab === 'search' ? 'aria-current="page"' : ''}>${esc(T('tabSearch'))}</a>
    <a href="./?tab=new" data-link ${state.tab === 'new' ? 'aria-current="page"' : ''}>${esc(T('tabNew'))}</a>
  </nav>`;
}

function searchFormHTML(value) {
  return `<form class="search" role="search" id="searchform" autocomplete="off">
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.6-3.6"></path></svg>
    <input id="q" name="q" type="search" value="${esc(value)}" placeholder="${esc(T('placeholder'))}" aria-label="${esc(T('placeholder'))}">
    <button class="clr ${value ? 'on' : ''}" type="button" id="clearq" aria-label="${esc(T('close'))}">×</button>
  </form>`;
}

/* ------------------------------------------------------------------ 뷰: 홈 */
/* 언어별 히어로 낱말: 실제 v1.0.5 표시값이 있는 낱말을 고른다(Supernova 가사 줄에서). */
const HERO_PICKS = {
  en: ['무한', '질문', '세포', '우주'],
  ko: ['우주', '무한', '질문', '세포'],
  ja: ['우주', '무한', '질문', '세포'],
  zht: ['우주', '무한', '질문', '세포'],
  vi: ['우주', '무한', '질문', '세포'],
  es: ['무한', '질문', '세포', '우주'],
  fr: ['무한', '질문', '세포', '우주']
};
function heroTag(w) {
  if (!w) return '';
  if (state.lang === 'ja' || state.lang === 'zht') return displayLabel(w);
  const m = wordMeaning(w);
  if (m) return m;
  if (isRomanWord(w)) return rawLabel(w);
  return '';
}
function heroPick(s) {
  if (!s) return null;
  if (state.heroPick[state.lang]) return state.heroPick[state.lang];
  const prefer = HERO_PICKS[state.lang] || HERO_PICKS.en;
  let pick = null;
  for (const t of prefer) {
    const w = s.words.find(x => x.text === t && x.ctx && heroTag(x));
    if (w) { pick = w; break; }
  }
  if (!pick) pick = s.words.find(x => x.ctx && heroTag(x)) || s.words.find(heroTag) || s.words[0];
  state.heroPick[state.lang] = pick;
  return pick;
}

function heroStageHTML(s) {
  if (!s) return '';
  const w = heroPick(s);
  if (!w) return '';
  const ctx = w.ctx || w.text;
  const tagLine = heroTag(w);
  const i = ctx.indexOf(w.text);
  const line = i >= 0
    ? esc(ctx.slice(0, i)) + `<span class="cap-w">${esc(ctx.slice(i, i + w.text.length))}${tagLine ? `<span class="cap-tag">${esc(tagLine)}</span>` : ''}</span>` + esc(ctx.slice(i + w.text.length))
    : esc(ctx);
  return `<div class="stage">
    <img data-vid="${s.v}" data-stage="max" src="${thumb(s.v, 'maxresdefault')}" alt="${esc(s.t)} music video still">
    <span class="stage-tag"><i></i> ${esc(T('stageTag'))}</span>
    <div class="cap"><div class="cap-bar"><div class="cap-line">${line}</div></div></div>
    <span class="stage-foot"><b>${esc(s.a)}</b> · ${esc(s.t)}</span>
  </div>`;
}

function viewHome() {
  const c = state.counts;
  const quick = ['ILLIT', '세기', '영원', 'Love', '순간'];
  const artistChips = state.artists.slice(0, 10);
  const list = state.artist ? state.songs.filter(s => s.a === state.artist) : state.songs;
  const visible = list.slice(0, state.shown);
  return `<div class="wrap">
    ${tabsHTML()}
    <section class="hero">
      <div class="hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">${esc(T('eyebrow'))}</p>
          <h1>${esc(T('h1'))}</h1>
          <p class="lede">${esc(T('lede')(nf(c.songs)))}</p>
          ${searchFormHTML('')}
          <div class="quick"><span>${esc(T('quick'))}</span>${quick.map(q => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <p class="principle">${esc(T('principle'))}</p>
        </div>
        ${heroStageHTML(state.featured)}
      </div>
    </section>
    <div class="stats">
      <span><b>${nf(c.songs)}</b><i>${esc(T('sSongs'))}</i></span>
      <span><b>${nf(c.words)}</b><i>${esc(T('sWords'))}</i></span>
      <span><b>${nf(c.artists)}</b><i>${esc(T('sArtists'))}</i></span>
      <span><b>${LANG_ORDER.length}</b><i>${esc(T('sLangs'))}</i></span>
    </div>
    <section class="section">
      <div class="section-head">
        <div><h2>${esc(T('topTitle'))}</h2><p class="lede">${esc(T('topSub'))}</p></div>
      </div>
      <div class="quick">${state.topWords.slice(0, 12).map(w => `<button class="chip" data-q="${esc(w.k)}"><b>${esc(w.k)}</b> ${'<span class="hanja" style="font-size:12px">' + esc(displayLabel({ label: w.h })) + '</span>'} <span class="n">${nf(w.n)}</span></button>`).join('')}</div>
    </section>
    <section class="section">
      <div class="section-head">
        <div><h2>${esc(T('songsTitle'))}</h2><p class="lede">${esc(T('songsSub'))}</p></div>
      </div>
      <div class="artistbar" role="group" aria-label="Artists">
        <button class="chip" data-artist="" aria-pressed="${state.artist === ''}">${esc(T('allArtists'))}</button>
        ${artistChips.map(([a, n]) => `<button class="chip" data-artist="${esc(a)}" aria-pressed="${state.artist === a}">${esc(a)} <span class="n">${nf(n)}</span></button>`).join('')}
      </div>
      <div class="song-grid">${visible.map(s => songCardHTML(s)).join('')}</div>
      ${list.length > visible.length ? `<div class="more-row"><button class="btn ghost" id="more">${esc(T('loadMore'))} (${nf(list.length - visible.length)})</button></div>` : ''}
    </section>
  </div>`;
}

/* ------------------------------------------------------------------ 뷰: 검색 */
function latinTokenHit(text, q) {
  if (!text || !q) return false;
  return new RegExp('(^|[^a-z])' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(text);
}
function rankWord(w, nq) {
  const t = norm(w.text), l = norm(rawLabel(w)), ko = norm(w.ko);
  const vals = [norm(w.en), norm(w.vi), norm(w.es), norm(w.fr)];
  if (t === nq) return 130;
  if (t.startsWith(nq)) return 118;
  if (t.includes(nq)) return 104;
  if (l === nq) return 96;
  if (latinTokenHit(l, nq) || (!/^[a-z]/.test(nq) && l.includes(nq))) return 82;
  if (vals.some(v => latinTokenHit(v, nq))) return 62;
  if (ko && !/^[a-z]/.test(nq) && ko.includes(nq)) return 42;
  return 0;
}
function rankSong(s, nq) {
  const a = norm(s.a), t = norm(s.t);
  if (a === nq) return 140;
  if (a.startsWith(nq)) return 128;
  if (t === nq) return 120;
  if (a.includes(nq)) return 112;
  if (t.startsWith(nq)) return 100;
  if (t.includes(nq)) return 90;
  if (s.search.includes(nq)) return 70;
  return 0;
}
function runSearch(q) {
  const nq = norm(q);
  const words = [], songs = [];
  if (!nq) return { words, songs, totalWords: 0 };
  for (const w of state.wordMap.values()) {
    const r = rankWord(w, nq);
    if (r) words.push({ w, r });
  }
  words.sort((x, y) => y.r - x.r || y.w.songs.length - x.w.songs.length || x.w.text.localeCompare(y.w.text));
  for (const s of state.songs) {
    const r = rankSong(s, nq);
    if (r) songs.push({ s, r });
  }
  songs.sort((x, y) => y.r - x.r || (y.s.r || '').localeCompare(x.s.r || ''));
  return { words: words.slice(0, 60).map(x => x.w), totalWords: words.length, songs: songs.map(x => x.s) };
}

function viewSearch() {
  const q = state.q;
  const { words, songs, totalWords } = runSearch(q);
  const songHits = new Set(songs.map(s => s.v));
  const wordSongs = new Set(words.flatMap(w => w.songs));
  const totalSongs = new Set([...songHits, ...wordSongs]).size;
  const any = words.length || songs.length;
  const wordSongsTop = !songs.length && words.length
    ? words[0].songs.map(id => state.byId.get(id)).filter(Boolean) : [];
  return `<div class="wrap">
    ${tabsHTML()}
    <section class="results-head">
      <button class="crumb" data-home>← ${esc(T('crumbHome'))}</button>
      ${searchFormHTML(q)}
      <div style="margin-top:20px">
        <h1>${esc(q)}</h1>
        <p class="meta">${any ? esc(T('resultMeta')(totalWords, totalSongs)) : esc(T('noResSub'))}</p>
      </div>
    </section>
    ${words.length ? `<section class="section">
      <div class="section-head"><h2>${esc(T('wordsSection'))}</h2><span class="count-pill">${nf(totalWords)}</span></div>
      <div class="word-grid">${words.slice(0, state.wordLimit).map((w, i) => wordResultCardHTML(w, !(i === 0 && wordSongsTop.length))).join('')}</div>
      ${words.length > state.wordLimit ? `<div class="more-row"><button class="btn ghost" id="more-words">${esc(T('loadMore'))}</button></div>` : ''}
    </section>` : ''}
    ${songs.length ? `<section class="section">
      <div class="section-head"><h2>${esc(T('songsSection'))}</h2><span class="count-pill">${nf(songs.length)}</span></div>
      <div class="song-grid">${songs.slice(0, state.songLimit).map(s => songCardHTML(s)).join('')}</div>
      ${songs.length > state.songLimit ? `<div class="more-row"><button class="btn ghost" id="more-songs">${esc(T('loadMore'))}</button></div>` : ''}
    </section>` : ''}
    ${wordSongsTop.length ? `<section class="section">
      <div class="section-head">
        <div><h2>${esc(T('songsSection'))}</h2><p class="lede">${esc(T('songsWith')(words[0].text, wordSongsTop.length))}</p></div>
        <button class="btn ghost small" data-wordpage="${esc(words[0].text)}">${esc(T('moreSongs')(nf(wordSongsTop.length)))} →</button>
      </div>
      <div class="song-grid">${wordSongsTop.slice(0, 8).map(s => songCardHTML(s)).join('')}</div>
    </section>` : ''}
    ${!any ? `<div class="empty">
      <h2>${esc(T('noResTitle'))}</h2>
      <p>${esc(T('noResSub'))}</p>
      <a class="btn primary" href="./?tab=new" data-link>${esc(T('tabNew'))} →</a>
    </div>` : ''}
  </div>`;
}

/* ------------------------------------------------------------------ 뷰: 낱말(역검색) */
function viewWord() {
  const w = state.wordMap.get(state.w);
  if (!w) return viewSearch();
  const list = w.songs.map(id => state.byId.get(id)).filter(Boolean);
  const kind = kindLabel(w);
  return `<div class="wrap">
    <section class="results-head">
      <button class="crumb" data-home>← ${esc(T('crumbHome'))}</button>
      <p class="eyebrow">${esc(T('wordsSection'))}</p>
      <div style="display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap">
        <h1 style="font-size:clamp(2.2rem,9vw,3.4rem)">${esc(w.text)}</h1>
        <span class="hanja${isHanja(rawLabel(w)) ? '' : ' latin'}" style="font-size:clamp(22px,6vw,34px);padding-bottom:6px">${esc(displayLabel(w))}</span>
      </div>
      ${wordMeaning(w) ? `<p class="mean wordpage" style="margin-top:10px;font-size:19px">${esc(wordMeaning(w))}</p>` : (isRomanWord(w) || state.lang === 'ja' || state.lang === 'zht' ? '' : `<p class="mean none" style="margin-top:10px;font-size:14px">${esc(T('noMean'))}</p>`)}
      <p class="meta">${esc(T('songsIn')(nf(list.length)))}${kind ? ' · ' + esc(kind) : ''}</p>
    </section>
    <section class="section">
      <div class="song-grid">${list.slice(0, state.songLimit).map(s => {
        const occ = s.words.find(x => x.text === w.text) || { label: w.label, text: w.text, ko: w.ko, en: w.en, vi: w.vi, es: w.es, fr: w.fr };
        return songCardHTML(s, occ);
      }).join('')}</div>
      ${list.length > state.songLimit ? `<div class="more-row"><button class="btn ghost" id="more-songs">${esc(T('loadMore'))}</button></div>` : ''}
    </section>
  </div>`;
}

/* ------------------------------------------------------------------ 뷰: 곡 */
function viewSong() {
  const s = state.byId.get(state.v);
  if (!s) {
    return `<div class="wrap"><section class="results-head">
      <button class="crumb" data-home>← ${esc(T('crumbHome'))}</button>
      <h1>${esc(T('emptySongTitle'))}</h1>
      <p class="meta">${esc(T('emptySongSub'))}</p>
      <div class="cta"><a class="btn primary" href="./?tab=new" data-link>${esc(T('tabNew'))} →</a></div>
    </section></div>`;
  }
  return `<div class="wrap">
    <section class="song-hero">
      <button class="crumb" data-home>← ${esc(T('crumbHome'))}</button>
      <div class="grid">
        <div class="cover">
          <span class="fallback" aria-hidden="true">새</span>
          <img data-vid="${s.v}" data-stage="max" src="${thumb(s.v, 'maxresdefault')}" alt="${esc(s.t)} music video still">
        </div>
        <div>
          <p class="eyebrow">${esc(s.a)}${s.o === 'translation' ? ' · ' + esc(T('translated')) : ''}</p>
          <h1>${esc(s.t)}</h1>
          <p class="meta">
            <b>${esc(dateLabel(s.r))}</b><span class="dot"></span>
            <span>${esc(T('inSong')(s.words.length))}</span>
          </p>
          <div class="cta">
            <a class="btn primary" href="${mvUrl(s.v)}" target="_blank" rel="noopener">▶ ${esc(T('watchMv'))}</a>
            <a class="btn ghost" href="${EXT_URL}" target="_blank" rel="noopener">${esc(T('getExt'))}</a>
            <button class="btn ghost small" data-copy="${encodeURIComponent(location.origin + location.pathname + '?v=' + s.v)}">${esc(T('copy'))}</button>
          </div>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="section-head"><h2>${esc(T('wordsSection'))}</h2><span class="count-pill">${nf(s.words.length)}</span></div>
      <div class="word-grid">${s.words.map(wordCardHTML).join('')}</div>
      <p class="note">${esc(T('note'))}</p>
    </section>
  </div>`;
}

/* ------------------------------------------------------------------ 뷰: 신곡 붙여넣기 */
function viewNew() {
  const ex = state.extract;
  return `<div class="wrap">
    ${tabsHTML()}
    <section class="paste">
      <p class="eyebrow">${esc(T('newEyebrow'))}</p>
      <h1>${esc(T('newH1'))}</h1>
      <p class="lede">${esc(T('newLede'))}</p>
      <textarea id="lyrics" aria-label="${esc(T('pastePlaceholder').split('\n')[0])}" placeholder="${esc(T('pastePlaceholder'))}"></textarea>
      <div class="paste-row">
        <button class="btn primary" id="extract">${esc(T('extract'))}</button>
        <span class="hint">${esc(T('hint'))}</span>
      </div>
      ${ex ? extractHTML(ex) : ''}
      <div class="request-card" id="request">
        <h2>${esc(T('reqTitle'))}</h2>
        <p>${esc(T('reqSub'))}</p>
        <div class="field-row">
          <div class="field"><label for="req-title">${esc(T('songField'))}</label><input id="req-title" type="text" autocomplete="off"></div>
          <div class="field"><label for="req-artist">${esc(T('artistField'))}</label><input id="req-artist" type="text" autocomplete="off"></div>
        </div>
        <button class="btn primary" id="req-btn">${esc(T('reqBtn'))}</button>
        <p class="tiny">${esc(T('demoNote'))}</p>
        ${savedRequestsHTML()}
      </div>
    </section>
  </div>`;
}

function extractHTML(ex) {
  if (!ex.length) {
    return `<div class="extract-out">
      <div class="empty" style="padding:34px 20px">
        <h2>${esc(T('noFound'))}</h2>
        <p>${esc(T('noFoundSub'))}</p>
      </div>
    </div>`;
  }
  return `<div class="extract-out">
    <div class="found-head"><h2>${esc(T('foundTitle'))}</h2><span class="count-pill">${esc(T('foundMeta')(ex.length))}</span></div>
    <div class="word-grid">${ex.map(e => wordCardHTML({
      text: e.text, label: e.label, ko: e.ko, en: e.en, vi: e.vi, es: e.es, fr: e.fr || e.en, ctx: e.line
    })).join('')}</div>
  </div>`;
}

function savedRequestsHTML() {
  let list = [];
  try { list = JSON.parse(localStorage.getItem(STORE_KEY_REQ) || '[]'); } catch (e) { list = []; }
  if (!list.length) return '';
  return `<div class="req-list"><span class="hint" style="letter-spacing:.12em;text-transform:uppercase;font-size:10px">${esc(T('yourReqs'))}</span>
    ${list.slice(-4).reverse().map(r => `<div>· ${esc(r.title)}${r.artist ? ' <span>' + esc(r.artist) + '</span>' : ''}</div>`).join('')}
  </div>`;
}

/* ------------------------------------------------------------------ 붙여넣기 추출 */
function extractWords(text) {
  const dict = state.dict && state.dict.words ? state.dict.words : {};
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const out = [], seen = new Set();
  for (const line of lines) {
    let i = 0;
    while (i < line.length) {
      let hit = null;
      for (let len = Math.min(6, line.length - i); len >= 2; len--) {
        const sub = line.slice(i, i + len);
        if (!/^[가-힣]+$/.test(sub)) continue;
        if (dict[sub]) { hit = sub; break; }
      }
      if (hit) {
        if (!seen.has(hit)) {
          seen.add(hit);
          const e = dict[hit];
          // e = [label, ko, en, vi, es]  (fr 은 en 으로 대체, v1.0.5 에 WORD_FR 없음)
          out.push({ text: hit, label: e[0], ko: e[1], en: e[2], vi: e[3], es: e[4], fr: e[2], line });
        }
        i += hit.length;
      } else i++;
    }
  }
  return out.slice(0, 12);
}

/* ------------------------------------------------------------------ 모달·토스트 */
function openModal(html) {
  const m = $('#modal');
  $('#modal-body').innerHTML = html;
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  const x = $('#modal-close');
  if (x) x.focus();
}
function closeModal() {
  $('#modal').hidden = true;
  document.body.style.overflow = '';
}
function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  requestAnimationFrame(() => t.classList.add('on'));
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('on'), 1900);
}

/* ------------------------------------------------------------------ 라우터·렌더 */
function routeFromLocation() {
  const p = new URLSearchParams(location.search);
  state.q = p.get('q') || '';
  state.v = p.get('v') || '';
  state.w = p.get('w') || '';
  state.tab = p.get('tab') === 'new' ? 'new' : 'search';
  if (!state.q && state.w) state.q = state.w;
}
function urlFor({ q, v, w, tab }) {
  const p = new URLSearchParams();
  if (v) p.set('v', v);
  if (w) p.set('w', w);
  else if (q) p.set('q', q);
  if (tab === 'new') p.set('tab', 'new');
  const s = p.toString();
  return './' + (s ? '?' + s : '');
}
function viewFor() {
  if (state.v) return viewSong();
  if (state.tab === 'new') return viewNew();
  if (state.w) return state.wordMap.has(state.w) ? viewWord() : viewSearch();
  if (state.q) return viewSearch();
  return viewHome();
}
function render({ keepFocus = false, scroll = true } = {}) {
  const app = $('#app');
  const active = document.activeElement;
  const focusId = keepFocus && active && active.id ? active.id : null;
  const caret = focusId ? active.selectionStart : null;
  app.innerHTML = viewFor();
  wire(app);
  paintHeader();
  if (focusId) {
    const el = document.getElementById(focusId);
    if (el) {
      el.focus();
      if (caret != null && el.setSelectionRange) { try { el.setSelectionRange(caret, caret); } catch (e) {} }
    }
  }
  if (scroll) window.scrollTo({ top: 0, behavior: 'auto' });
}
function navigate(url, replace = false) {
  if (replace) history.replaceState(null, '', url);
  else history.pushState(null, '', url);
  routeFromLocation();
  state.shown = 24; state.wordLimit = 24; state.songLimit = 24; state.artist = '';
  render({ scroll: true });
}

/* ------------------------------------------------------------------ 이벤트 */
function wire(root) {
  root.querySelectorAll('img[data-vid]').forEach(img => {
    img.addEventListener('load', () => img.classList.add('ready'));
    img.addEventListener('error', () => {
      if (img.dataset.stage === 'max') {
        img.dataset.stage = 'mq';
        img.src = thumb(img.dataset.vid, 'mqdefault');
      } else {
        img.remove();
      }
    });
  });
  const form = root.querySelector('#searchform');
  if (form) {
    const input = form.querySelector('#q');
    let composing = false;
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; liveSearch(input.value); });
    input.addEventListener('input', () => {
      form.querySelector('.clr').classList.toggle('on', !!input.value);
      if (!composing) liveSearch(input.value);
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      navigate(urlFor({ q: input.value.trim() }));
    });
    form.querySelector('.clr').addEventListener('click', () => {
      input.value = '';
      form.querySelector('.clr').classList.remove('on');
      navigate('./');
      const q = document.getElementById('q'); if (q) q.focus();
    });
  }
  root.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => navigate(urlFor({ q: b.dataset.q }))));
  root.querySelectorAll('[data-artist]').forEach(b => b.addEventListener('click', () => {
    state.artist = b.dataset.artist; state.shown = 24; render({ scroll: false });
  }));
  root.querySelector('[data-home]')?.addEventListener('click', () => navigate('./'));
  root.querySelector('#more')?.addEventListener('click', () => { state.shown += 24; render({ scroll: false }); });
  root.querySelector('#more-songs')?.addEventListener('click', () => { state.songLimit += 24; render({ scroll: false }); });
  root.querySelector('#more-words')?.addEventListener('click', () => { state.wordLimit += 24; render({ scroll: false }); });
  root.querySelectorAll('[data-wordpage]').forEach(b => b.addEventListener('click', () => {
    navigate(urlFor({ w: b.dataset.wordpage }));
  }));
  root.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const url = decodeURIComponent(b.dataset.copy);
    try { await navigator.clipboard.writeText(url); toast(T('copied')); }
    catch (e) { window.prompt(T('copy'), url); }
  }));
  const extractBtn = root.querySelector('#extract');
  if (extractBtn) {
    const ta = root.querySelector('#lyrics');
    if (state.lyricsDraft) ta.value = state.lyricsDraft;
    ta.addEventListener('input', () => { state.lyricsDraft = ta.value; });
    extractBtn.addEventListener('click', async () => {
      const text = ta.value.trim();
      if (!text) { ta.focus(); return; }
      extractBtn.disabled = true; extractBtn.textContent = '…';
      try {
        await ensureDict();
        state.extract = extractWords(text);
      } catch (e) {
        state.extract = [];
        toast('Dictionary could not load');
      }
      render({ scroll: false });
    });
  }
  const reqBtn = root.querySelector('#req-btn');
  if (reqBtn) {
    reqBtn.addEventListener('click', () => {
      const title = (root.querySelector('#req-title') || {}).value || '';
      const artist = (root.querySelector('#req-artist') || {}).value || '';
      if (!title.trim()) {
        const el = root.querySelector('#req-title');
        if (el) el.focus();
        return;
      }
      let list = [];
      try { list = JSON.parse(localStorage.getItem(STORE_KEY_REQ) || '[]'); } catch (e) { list = []; }
      list.push({ title: title.trim(), artist: artist.trim(), at: new Date().toISOString() });
      try { localStorage.setItem(STORE_KEY_REQ, JSON.stringify(list)); } catch (e) {}
      // 시안: 요청은 Google Form / Cloudflare Worker로 보낼 자리 (REQUEST_ENDPOINT).
      openModal(`<div class="check-ring">✓</div>
        <h2 id="modal-title">${esc(T('reqDoneTitle'))}</h2>
        <p>${esc(T('reqDone'))}</p>
        <div class="req-name"><span>${esc(T('songField'))}</span><b>${esc(title.trim())}</b>${artist.trim() ? `<span style="margin-top:6px">${esc(T('artistField').split('(')[0].trim())}</span><b style="font-size:13px;font-weight:600">${esc(artist.trim())}</b>` : ''}</div>
        <p class="tiny">${esc(T('demoNote'))}</p>
        <button class="btn primary block" id="modal-ok" style="margin-top:16px">${esc(T('close'))}</button>`);
      $('#modal-ok').addEventListener('click', closeModal);
      render({ scroll: false });
    });
  }
  root.querySelectorAll('#modal-close, #modal-ok').forEach(b => b.addEventListener('click', closeModal));
}

let liveTimer = null;
function liveSearch(value) {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const q = value.trim();
    state.q = q; state.w = ''; state.v = ''; state.tab = 'search';
    state.wordLimit = 24; state.songLimit = 24;
    history.replaceState(null, '', urlFor({ q }));
    render({ keepFocus: true, scroll: false });
  }, 150);
}

function paintHeader() {
  const nav = $('#langs');
  if (nav && !nav.dataset.built) {
    nav.innerHTML = LANG_ORDER.map(l =>
      `<button data-lang="${l}" aria-pressed="false" aria-label="${esc(I18N[l].name)}" title="${esc(I18N[l].name)}">${esc(I18N[l].short)}</button>`).join('');
    nav.addEventListener('click', e => {
      const b = e.target.closest('button[data-lang]');
      if (!b) return;
      setLang(b.dataset.lang);
    });
    nav.dataset.built = '1';
  }
  nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === state.lang)));
  document.documentElement.lang = HTML_LANG[state.lang] || 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    const map = { getExt: T('getExtShort'), navNew: T('tabNew'), footNote: T('note'), footLine: T('footLine') };
    if (map[k]) el.textContent = map[k];
  });
  document.title = state.v && state.byId.get(state.v)
    ? `${state.byId.get(state.v).t} · ${state.byId.get(state.v).a} · Saegim`
    : state.q ? `${state.q} · Saegim`
    : state.tab === 'new' ? `${T('tabNew')} · Saegim`
    : 'Saegim · the meaning under every K-pop line';
}

function setLang(l) {
  if (l === 'zh') l = 'zht';                 // 옛 시안 저장값 호환
  if (!I18N[l]) return;
  state.lang = l;
  try { localStorage.setItem(STORE_KEY_LANG, l); } catch (e) {}
  render({ keepFocus: true, scroll: false });
}

/* ------------------------------------------------------------------ 시작 */
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && a.target !== '_blank') {
    e.preventDefault();
    navigate(a.getAttribute('href'));
  }
});
window.addEventListener('popstate', () => { routeFromLocation(); render({ scroll: true }); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
$('#modal-close').addEventListener('click', closeModal);

(async function boot() {
  try {
    let saved = localStorage.getItem(STORE_KEY_LANG);
    if (saved === 'zh') saved = 'zht';
    state.lang = I18N[saved] ? saved : 'en';
  } catch (e) {}
  try {
    await loadData();
  } catch (err) {
    $('#app').innerHTML = `<div class="wrap"><div class="empty"><h2>Dictionary unavailable</h2><p>data/songs-index.json could not be loaded (${esc(err.message)}).</p></div></div>`;
    paintHeader();
    return;
  }
  routeFromLocation();
  render({ scroll: false });
  paintHeader();
})();
