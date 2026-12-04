import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const setText = (selector, text) => { const el = $(selector); if (el) el.textContent = text; };
const setHtml = (selector, html) => { const el = $(selector); if (el) el.innerHTML = html; };

// --- Page navigation ---
function showPage(pageName) {
  $$('.page').forEach(page => page.classList.toggle('active', page.id === `page-${pageName}`));
  $$('.nav-link').forEach(link => link.classList.toggle('active', link.dataset.page === pageName));
  $('#mainNav')?.classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (pageName === 'map') {
    requestAnimationFrame(() => {
      resizeRenderer();
      if (mlMap) mlMap.resize();
    });
  }
}
$$('[data-page]').forEach(button => button.addEventListener('click', () => showPage(button.dataset.page)));
$$('[data-nav="about"]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault(); showPage('history'); setTimeout(() => $('#about')?.scrollIntoView({ behavior: 'smooth' }), 80);
}));
$$('[data-jump]').forEach(button => button.addEventListener('click', () => $(`#${button.dataset.jump}`)?.scrollIntoView({ behavior: 'smooth' })));
$('#mobileMenu')?.addEventListener('click', () => $('#mainNav')?.classList.toggle('open'));

// =========================================================================
// CHAPTER 02: 映月山房（民國 48 年羅家老宅）田野資料、3D 空間熱點與一旁圖文資訊欄
// =========================================================================
const houseArchiveData = {
  history: {
    indexLabel: 'ARCHIVE 01 / 04',
    kicker: '1952 LUO FAMILY HOUSE · PRESERVATION AESTHETICS',
    title: '民國 48 年羅家老宅｜保存美學與百年工法',
    subtitle: '「新的隨時要都有，但老的拆了就沒了。」',
    mediaTag: '01 / 老屋歷史與工法',
    mediaSub: 'ROOF TRUSS & LOAD-BEARING WALL',
    modelSlot: false,
    photos: [
      { src: './photo/老屋門口.jpg', caption: '映月山房老屋門口' },
      { src: './photo/IMG_20261011_135844.jpg', caption: '室內保留原始木構造與展演空間' }
    ],
    stories: [
      {
        heading: '防禦型街廓與分家門檻痕跡',
        text: '建於約 1952 年（民國 48 年）的羅家老宅，順應大茅埔防禦型聚落窄街格局，採「中庭在內、門向內開」的配置，早期門口空地曾用於圈養雞豬，牆面女兒牆則留有當年書寫標語的痕跡。屋內原本與隔壁相通，後來羅家分家才將通道封起，至今仍保留清晰的門檻記憶。'
      },
      {
        heading: '歷時 11 個月清理的「保存美學」',
        text: '羅家人搬離三十餘年後，團隊耗費 11 個月清運整理，堅持不貼新地磚、不粉刷掩蓋斑駁牆面，百分之百留存歲月使用痕跡；後方增建的廚房與廁所，則特地尋訪全臺僅剩兩處販售的傳統陶瓷磚（磁二磚）修補。'
      },
      {
        heading: '無柱承重牆與大甲溪撈回的檜木',
        text: '全棟採用「無柱承重牆系統」，門窗上方以木製或磚製「楣梁」承接磚牆重量。民國四十幾年鄉下多為土角厝、紅磚極為昂貴，初代屋主卻以「百年住宅」規格聘請大師傅興建，並與父親親赴大甲溪撈取上游林場漂流檜木作為棟梁。'
      }
    ],
    tags: ['民國48年羅家老宅', '保存美學', '無柱承重牆', '大甲溪漂流檜木', '磁二磚']
  },
  floor1: {
    indexLabel: 'ARCHIVE 02 / 04',
    kicker: 'FLOOR 01 · 3D SCAN & INTERACTIVE HOTSPOTS',
    title: '一樓空間導覽｜煮咖啡、樓梯與老屋細節',
    subtitle: '點擊 3D 模型上的空間標點，於一旁展開現場照片與空間介紹',
    mediaTag: '02 / 一樓 3D 空間模型 (oldhouse.glb)',
    mediaSub: 'CLICK PIN FOR PHOTOS · DRAG TO ROTATE',
    modelSlot: true,
    autoLoadModel: true,
    modelPath: './models/oldhouse.glb',
    modelLabel: 'models/oldhouse.glb（一樓模型）',
    hotspots: [
      {
        id: 'f1-coffee',
        number: '01',
        label: '煮咖啡',
        subtitle: '一樓空間・手沖與咖啡交流角落',
        markerName: 'POI_COFFEE',
        pos: [1.51, 0.34, 0.09],
        camOffset: [2.2, 1.9, 2.1],
        photos: [
          { src: './photo/IMG_20260509_124309.jpg', caption: '煮咖啡' }
        ],
        desc: '映月山房一樓的煮咖啡空間，讓來訪旅人與在地夥伴能在老屋沉穩的氛圍中沖煮咖啡、駐足交流，為傳統老宅注入日常生活的溫度。'
      },
      {
        id: 'f1-stairs',
        number: '02',
        label: '樓梯',
        subtitle: '一樓往二樓動線・木構階梯節點',
        markerName: 'POI_STAIRS',
        pos: [-0.21, 0.22, 0.32],
        camOffset: [1.9, 2.0, 2.2],
        photos: [
          { src: './photo/IMG_20260509_124440.jpg', caption: '樓梯' }
        ],
        desc: '連接一樓生活場域與二樓木構展演空間的樓梯節點，串聯起老屋上下樓層的動線與空間層次。'
      },
      {
        id: 'f1-restroom',
        number: '03',
        label: '廁所門口',
        subtitle: '一樓後方動線・廁所出入口空間',
        markerName: 'POI_RESTROOM',
        pos: [-0.08, 0.04, -1.70],
        camOffset: [1.8, 2.1, -2.0],
        photos: [
          { src: './photo/IMG_20260509_124707.jpg', caption: '廁所門口' }
        ],
        desc: '位於一樓深處的廁所門口空間，記錄老屋增建與生活機能修繕後的動線配置與現場細節。'
      },
      {
        id: 'f1-under-stairs',
        number: '04',
        label: '樓梯下的櫃子',
        subtitle: '樓梯下方空間・收納與老件配置',
        markerName: 'POI_UNDER_STAIRS',
        pos: [-0.15, 0.37, 1.45],
        camOffset: [-2.0, 1.9, 2.2],
        photos: [
          { src: './photo/IMG_20260509_124217.jpg', caption: '樓梯下的櫃子' }
        ],
        desc: '善用樓梯下方畸零空間設置的櫃體，展現老屋在有限格局中兼顧收納機能與空間利用的巧思。'
      },
      {
        id: 'f1-wall-decor',
        number: '05',
        label: '牆上裝飾',
        subtitle: '一樓牆面細節・空間陳設與擺飾',
        markerName: 'POI_WALL_DECOR',
        pos: [2.14, 0.71, -0.48],
        camOffset: [2.4, 2.0, -1.8],
        photos: [
          { src: './photo/IMG_20260509_124251.jpg', caption: '牆上裝飾' }
        ],
        desc: '一樓牆面上的裝飾與陳設細節，為老屋斑駁牆面增添視覺焦點與空間故事感。'
      }
    ],
    photos: [
      { src: './photo/IMG_20260509_124309.jpg', caption: '煮咖啡' }
    ],
    stories: [
      {
        heading: '煮咖啡與上下樓梯動線',
        text: '一樓配置「煮咖啡」（[1.51, 0.34, 0.09]）與「樓梯」（[-0.21, 0.22, 0.32]）兩個核心標點，串聯起老屋生活交流與通往二樓的空間動線。'
      },
      {
        heading: '樓梯下的櫃子與廁所門口',
        text: '透過「樓梯下的櫃子」（[-0.15, 0.37, 1.45]）與「廁所門口」（[-0.08, 0.04, -1.70]）標點，呈現一樓局部空間配置與生活機能細節。'
      },
      {
        heading: '牆上裝飾與現場影像對照',
        text: '於「牆上裝飾」（[2.14, 0.71, -0.48]）設置標點，點擊模型上的任一標點即可於一旁展開對應的現場照片與說明。'
      }
    ],
    tags: ['3D室內模型', '煮咖啡', '樓梯', '廁所門口', '樓梯下的櫃子', '牆上裝飾']
  },
  floor2: {
    indexLabel: 'ARCHIVE 03 / 04',
    kicker: 'FLOOR 02 & MEZZANINE · 3D TIMBER TRUSS',
    title: '二樓木構與展演場域｜4 米跨距格子梁工藝',
    subtitle: '點擊 3D 模型上的空間標點，檢視屋架工法與策展空間照片',
    mediaTag: '03 / 二樓 3D 空間模型 (oldhouse2.glb)',
    mediaSub: 'CLICK PIN FOR PHOTOS · DRAG TO ROTATE',
    modelSlot: true,
    autoLoadModel: true,
    modelPath: './models/oldhouse2.glb',
    modelLabel: 'models/oldhouse2.glb（二樓模型）',
    hotspots: [
      {
        id: 'f2-truss',
        number: '01',
        label: '4 米跨距格子梁',
        subtitle: '二樓屋頂木桁架・室內完全不落柱',
        markerName: 'POI_TRUSS',
        pos: [0.0, 1.35, 0.1],
        camOffset: [2.4, 2.3, 2.6],
        photos: [
          { src: './photo/IMG_20261011_135844.jpg', caption: '二樓未經天花板包覆的傳統木桁架結構' }
        ],
        desc: '二樓抬頭即可看見未經天花板包覆的傳統屋頂木桁架。傳統木匠在室內完全不落柱的情況下，以類似東海路思義教堂的大型格子梁力學系統撐起超過 4 公尺的跨距，展現高超結構智慧。'
      },
      {
        id: 'f2-beam',
        number: '02',
        label: '1：2 抗壓漂流檜木梁',
        subtitle: '大甲溪上游林場漂流檜木・垂直立放工法',
        markerName: 'POI_BEAM',
        pos: [-0.95, 1.15, -0.35],
        camOffset: [-2.3, 2.1, 2.2],
        photos: [
          { src: './photo/IMG_20261011_135844.jpg', caption: '大甲溪撈回的檜木棟梁與雨淋板細節' }
        ],
        desc: '初代屋主與父親親赴大甲溪撈取上游林場漂流檜木作為棟梁，橫梁木材嚴格遵循「寬高比 1：2（如高 400mm、寬 200mm）」規格，並採垂直立放方式架設以獲得最大抗彎與抗壓強度，歷經九二一強震依然穩固不垮。'
      },
      {
        id: 'f2-gallery',
        number: '03',
        label: '10–15 件小型策展區',
        subtitle: '二樓開放陳列場域・藝術家駐村創作展示',
        markerName: 'POI_GALLERY',
        pos: [0.85, 0.65, 0.45],
        camOffset: [2.5, 2.2, 2.4],
        photos: [
          { src: './photo/IMG_20261011_135844.jpg', caption: '二樓小型展覽與地方文化策展空間' },
          { src: './photo/老屋門口.jpg', caption: '映月山房南營創生與駐村基地' }
        ],
        desc: '二樓定位為可容納 10 至 15 件作品尺度的藝術策展與創作陳列室，保留斑駁牆面與原始木窗採光，讓駐村藝術家與大茅埔在地故事在同一座老屋裡對話。'
      },
      {
        id: 'f2-mezzanine',
        number: '04',
        label: '夾層休憩空間',
        subtitle: '二樓上方夾層・駐村創作者生活起居區',
        markerName: 'POI_MEZZANINE',
        pos: [0.25, 1.48, -0.85],
        camOffset: [2.1, 2.4, -2.5],
        photos: [
          { src: './photo/IMG_20261011_135844.jpg', caption: '一樓交流、二樓陳列、夾層休憩的分層機能' }
        ],
        desc: '整體空間採分層機能規劃：一樓作為庄民與訪客的交流客廳，二樓作為策展陳列室，夾層則提供駐村創作者休憩，在私人維護、水電安全與公共開放之間取得平衡。'
      }
    ],
    photos: [
      { src: './photo/IMG_20261011_135844.jpg', caption: '二樓木桁架結構與小型展覽空間' }
    ],
    stories: [
      {
        heading: '不用落柱的 4 米跨距格子梁系統',
        text: '二樓抬頭即可看見未經天花板包覆的傳統屋頂木桁架。傳統木匠在室內完全不落柱的情況下，以類似東海路思義教堂的大型格子梁力學系統撐起超過 4 公尺的跨距，展現高超結構智慧。'
      },
      {
        heading: '1：2 寬高比的「立放」抗壓檜木橫梁',
        text: '橫梁木材嚴格遵循「寬高比 1：2（如高 400mm、寬 200mm）」規格，並採垂直立放方式架設以獲得最大抗彎與抗壓強度，確保老宅歷經百年與九二一強震依然穩固不垮。'
      },
      {
        heading: '藝術家駐村與 10–15 件作品策展平台',
        text: '空間規劃採分層機能：一樓作為庄民與訪客的交流客廳，二樓作為可容納 10 至 15 件作品尺度的藝術策展與創作陳列室，夾層則提供駐村創作者休憩，在私人維護、水電安全與公共開放之間取得平衡。'
      }
    ],
    tags: ['4米跨距格子梁', '1:2抗壓檜木梁', '點擊標點看照片', '藝術家駐村', '10-15件小型策展']
  },
  vision: {
    indexLabel: 'ARCHIVE 04 / 04',
    kicker: 'COMMUNITY CO-PROSPERITY · TOURISM ECONOMY',
    title: '屋主的願景｜讓老屋成為地方共好的起點',
    subtitle: '「如果只因為是自己的空間就不讓別人用，地方就永遠不會進步。」',
    mediaTag: '04 / 屋主願景與地方共好',
    mediaSub: 'EDUCATION · CULTURE · DESIGN',
    modelSlot: false,
    photos: [
      { src: './photo/老屋門口.jpg', caption: '映月山房與大茅埔創生基地' },
      { src: './photo/IMG_20261011_135844.jpg', caption: '老屋空間與地方文化交流' }
    ],
    stories: [
      {
        heading: '無償提供花房給東勢高工木工科打造茶室',
        text: '屋主出身建築系並深愛茶道與傳統建築，主動邀請屢獲金牌的東勢高工木工科師生進駐花房空間打造茶室，不僅無償提供場地、負擔清潔費，更將前五年的營運權與所有營收全數交給學校與學生，實踐教育與地方共好。'
      },
      {
        heading: '「掛在樹上的圖書館」觀光經濟藍圖',
        text: '受北海道四季彩之丘啟發，屋主構思讓親子與遊客在套袋紙上彩繪後包上果樹，在梨樹尚無收成產值的生長期，提前創造整座山頭五彩繽紛的「掛在樹上的圖書館」體驗經濟與茶館風景。'
      },
      {
        heading: '以學術與紀錄片格局守護地方記憶',
        text: '不同於流於表面的網紅打卡，屋主長年搶救書法家董陽孜題字舊招牌、鼓勵大學生駐點建置 3D 空間模型，並以紀錄片規格拍攝三山國王科儀，期望為物品與建築烙印下無法被 3D 列印取代的人文故事。'
      }
    ],
    tags: ['東勢高工木工科茶室', '掛在樹上的圖書館', '前五年營收全給學生', '董陽孜舊招牌收藏', '學術級地方紀錄']
  }
};

let currentHouseKey = 'history';
let currentHousePhotoIdx = 0;

// --- 映月山房專屬 Three.js 3D 模型與空間熱點標記檢視器 ---
let houseViewer = null;

function initHouse3dViewer() {
  if (houseViewer) return houseViewer;
  const hCanvas = $('#house3dCanvas');
  const hotspotLayer = $('#houseHotspotLayer');
  const drawerEl = $('#houseHotspotDrawer');
  if (!hCanvas) return null;

  const hScene = new THREE.Scene();
  hScene.background = new THREE.Color(0x24382e);

  const hCamera = new THREE.PerspectiveCamera(42, 16 / 10, 0.05, 500);
  hCamera.position.set(4, 3.2, 4.5);

  const hRenderer = new THREE.WebGLRenderer({ canvas: hCanvas, antialias: true });
  hRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  hRenderer.outputColorSpace = THREE.SRGBColorSpace;
  hRenderer.toneMapping = THREE.ACESFilmicToneMapping;
  hRenderer.toneMappingExposure = 1.15;

  const hControls = new OrbitControls(hCamera, hRenderer.domElement);
  hControls.enableDamping = true;
  hControls.dampingFactor = 0.07;

  hScene.add(new THREE.HemisphereLight(0xfff8eb, 0x4a5848, 2.1));
  const dirLight1 = new THREE.DirectionalLight(0xfff1d6, 2.0);
  dirLight1.position.set(6, 10, 8);
  hScene.add(dirLight1);
  const dirLight2 = new THREE.DirectionalLight(0xd9e6f2, 0.9);
  dirLight2.position.set(-6, 5, -6);
  hScene.add(dirLight2);

  const loader = new GLTFLoader();
  const hRaycaster = new THREE.Raycaster();
  const hPointer = new THREE.Vector2();

  let currentModel = null;
  let loadedUrl = '';
  let defaultTarget = new THREE.Vector3(0, 0.7, 0);
  let defaultCamPos = new THREE.Vector3(3.6, 3.3, 3.8);
  let activeHotspots = [];
  let activeHotspotId = null;
  let activeHotspotPhotoIdx = 0;
  let pickCoordMode = false;

  // 滑順飛行相機動畫目標
  let flyAnim = null;

  function resizeHouseViewer() {
    const frame = hCanvas.parentElement;
    if (!frame || hCanvas.style.display === 'none') return;
    const w = Math.max(1, frame.clientWidth);
    const h = Math.max(1, frame.clientHeight);
    hRenderer.setSize(w, h, false);
    hCamera.aspect = w / h;
    hCamera.updateProjectionMatrix();
  }

  function closeHotspotDrawer() {
    activeHotspotId = null;
    if (drawerEl) {
      drawerEl.style.display = 'none';
      drawerEl.setAttribute('aria-hidden', 'true');
    }
    const summaryEl = $('#houseSummaryView');
    if (summaryEl) summaryEl.style.display = 'block';
    if (hotspotLayer) {
      $$('.house-hotspot-pin', hotspotLayer).forEach(el => el.classList.remove('active'));
    }
    $$('.house-photo-btn[data-hotspot-id]').forEach(btn => btn.classList.remove('active'));
  }

  function renderDrawerPhoto(hs) {
    const photos = hs.photos || [];
    const photoBox = $('#hotspotDrawerPhotoBox');
    if (!photos.length) {
      if (photoBox) photoBox.style.display = 'none';
      return;
    }
    if (photoBox) photoBox.style.display = 'block';
    activeHotspotPhotoIdx = (activeHotspotPhotoIdx + photos.length) % photos.length;
    const p = photos[activeHotspotPhotoIdx];
    const img = $('#hotspotDrawerImg');
    if (img) {
      img.src = p.src;
      img.alt = p.caption || hs.label;
      img.onclick = () => openSingleImageLightbox(p.src, `${hs.label}｜${p.caption || ''}`, photos.length > 1);
    }
    setText('#hotspotDrawerPhotoCap', p.caption || hs.label);
    setText('#hotspotPhotoCount', `${activeHotspotPhotoIdx + 1}/${photos.length}`);
    const nav = $('#hotspotDrawerPhotoNav');
    if (nav) nav.style.display = photos.length > 1 ? 'inline-flex' : 'none';
  }

  function openHotspot(hsId, moveCam = true) {
    const entry = activeHotspots.find(item => item.data.id === hsId);
    if (!entry) return;
    const hs = entry.data;
    activeHotspotId = hsId;
    activeHotspotPhotoIdx = 0;

    if (hotspotLayer) {
      $$('.house-hotspot-pin', hotspotLayer).forEach(el => {
        el.classList.toggle('active', el.dataset.hsId === hsId);
      });
    }
    $$('.house-photo-btn[data-hotspot-id]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.hotspotId === hsId);
    });

    setText('#hotspotDrawerBadge', `POINT ${hs.number} / 0${activeHotspots.length}`);
    setText('#hotspotDrawerTitle', hs.label);
    setText('#hotspotDrawerSub', hs.subtitle || '');
    setText('#hotspotDrawerDesc', hs.desc || '');
    renderDrawerPhoto(hs);

    const summaryEl = $('#houseSummaryView');
    if (summaryEl) summaryEl.style.display = 'none';
    if (drawerEl) {
      drawerEl.style.display = 'flex';
      drawerEl.setAttribute('aria-hidden', 'false');
    }

    if (moveCam) {
      const targetPos = entry.worldPos.clone();
      const offset = Array.isArray(hs.camOffset)
        ? new THREE.Vector3(hs.camOffset[0], hs.camOffset[1], hs.camOffset[2])
        : new THREE.Vector3(2.2, 2.2, 2.5);
      // 稍微往左側偏一點，讓模型重點落在畫面左半邊、不被右側資訊欄遮住
      const camDest = targetPos.clone().add(offset);
      flyAnim = {
        startTarget: hControls.target.clone(),
        endTarget: targetPos,
        startCam: hCamera.position.clone(),
        endCam: camDest,
        progress: 0
      };
    }
  }

  $('#hotspotDrawerClose')?.addEventListener('click', closeHotspotDrawer);
  $('#hotspotPhotoPrev')?.addEventListener('click', () => {
    const entry = activeHotspots.find(item => item.data.id === activeHotspotId);
    if (!entry) return;
    activeHotspotPhotoIdx--;
    renderDrawerPhoto(entry.data);
  });
  $('#hotspotPhotoNext')?.addEventListener('click', () => {
    const entry = activeHotspots.find(item => item.data.id === activeHotspotId);
    if (!entry) return;
    activeHotspotPhotoIdx++;
    renderDrawerPhoto(entry.data);
  });

  function setupHotspots(hotspotsConfig = []) {
    activeHotspots = [];
    closeHotspotDrawer();
    if (!hotspotLayer) return;
    hotspotLayer.innerHTML = '';

    // 檢查模型內部是否已有 Blender 命名的 Empty 定位點（例如 POI_GRANARY）
    const namedMarkers = new Map();
    if (currentModel) {
      currentModel.traverse(obj => {
        const name = (obj.name || '').trim().toUpperCase();
        if (name.startsWith('POI_')) {
          const wp = new THREE.Vector3();
          obj.getWorldPosition(wp);
          namedMarkers.set(name, wp);
          obj.visible = false;
        }
      });
    }

    hotspotsConfig.forEach(hs => {
      const markerKey = (hs.markerName || '').toUpperCase();
      const worldPos = namedMarkers.has(markerKey)
        ? namedMarkers.get(markerKey).clone()
        : new THREE.Vector3(hs.pos[0], hs.pos[1], hs.pos[2]);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'house-hotspot-pin';
      btn.dataset.hsId = hs.id;
      btn.innerHTML = `<span class="pin-num">${escapeHtml(hs.number)}</span><span>${escapeHtml(hs.label)}</span>`;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (activeHotspotId === hs.id) {
          closeHotspotDrawer();
        } else {
          openHotspot(hs.id, true);
        }
      });
      hotspotLayer.appendChild(btn);
      activeHotspots.push({ data: hs, worldPos, el: btn });
    });

    hotspotLayer.style.display = activeHotspots.length ? 'block' : 'none';
  }

  function updateHotspotScreenPositions() {
    if (!hotspotLayer || hotspotLayer.style.display === 'none' || !activeHotspots.length) return;
    const w = hCanvas.clientWidth;
    const h = hCanvas.clientHeight;
    if (!w || !h) return;

    const proj = new THREE.Vector3();
    activeHotspots.forEach(item => {
      proj.copy(item.worldPos).project(hCamera);
      const isBehind = proj.z > 1;
      const x = (proj.x * 0.5 + 0.5) * w;
      const y = (-proj.y * 0.5 + 0.5) * h;

      if (isBehind || x < -40 || x > w + 40 || y < -40 || y > h + 40) {
        item.el.style.display = 'none';
      } else {
        item.el.style.display = 'inline-flex';
        item.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }
    });
  }

  function resetCamera() {
    closeHotspotDrawer();
    flyAnim = {
      startTarget: hControls.target.clone(),
      endTarget: defaultTarget.clone(),
      startCam: hCamera.position.clone(),
      endCam: defaultCamPos.clone(),
      progress: 0
    };
  }

  function buildProceduralFallbackHouse(floorKey) {
    const group = new THREE.Group();
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.85 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7b583b, roughness: 0.7 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x9b8e7e, roughness: 0.9 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.12, 3.0), floorMat);
    group.add(base);

    if (floorKey === 'floor2') {
      // 二樓木桁架格子梁示意結構
      const postPositions = [[-1.9, -1.3], [1.9, -1.3], [-1.9, 1.3], [1.9, 1.3]];
      postPositions.forEach(([px, pz]) => {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.16), wallMat);
        wall.position.set(px, 0.6, pz);
        group.add(wall);
      });
      for (let z = -1.2; z <= 1.21; z += 0.6) {
        const beam = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.14, 0.08), woodMat);
        beam.position.set(0, 1.25, z);
        group.add(beam);
      }
      for (let x = -1.8; x <= 1.81; x += 0.6) {
        const cross = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 2.7), woodMat);
        cross.position.set(x, 1.25, 0);
        group.add(cross);
      }
    } else {
      // 一樓隔間示意結構
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.15, 0.14), wallMat);
      backWall.position.set(0, 0.62, -1.43);
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 3.0), wallMat);
      leftWall.position.set(-2.03, 0.62, 0);
      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 3.0), wallMat);
      rightWall.position.set(2.03, 0.62, 0);
      const inner1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 1.3), wallMat);
      inner1.position.set(-0.6, 0.55, 0.8);
      const inner2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 1.3), wallMat);
      inner2.position.set(0.65, 0.55, 0.8);
      group.add(backWall, leftWall, rightWall, inner1, inner2);
    }
    return group;
  }

  function applyScene(gltfScene, label, hotspotsConfig = []) {
    if (currentModel) hScene.remove(currentModel);
    currentModel = gltfScene;
    hScene.add(currentModel);
    currentModel.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(currentModel);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.1);
    const scale = 4.5 / maxDim;

    currentModel.scale.multiplyScalar(scale);
    currentModel.position.set(
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale
    );
    currentModel.updateMatrixWorld(true);

    const fittedBox = new THREE.Box3().setFromObject(currentModel);
    const fittedCenter = fittedBox.getCenter(new THREE.Vector3());
    defaultTarget.copy(fittedCenter);
    defaultCamPos.set(fittedCenter.x + 3.4, fittedCenter.y + 2.8, fittedCenter.z + 3.6);

    hControls.target.copy(defaultTarget);
    hCamera.position.copy(defaultCamPos);
    hControls.minDistance = 0.6;
    hControls.maxDistance = 20;
    hControls.update();

    setupHotspots(hotspotsConfig);
    setText('#houseModelStatusText', `已載入 3D 模型：${label}（點擊模型標點可開啟圖文資訊欄）`);
  }

  async function loadUrl(url, label, hotspotsConfig = [], floorKey = 'floor1') {
    if (loadedUrl === url && currentModel) {
      resizeHouseViewer();
      setupHotspots(hotspotsConfig);
      return;
    }
    setText('#houseModelStatusText', `正在載入 ${label}…`);
    try {
      const gltf = await loader.loadAsync(url);
      loadedUrl = url;
      applyScene(gltf.scene, label, hotspotsConfig);
    } catch (err) {
      console.warn('House 3D model not found, using schematic layout:', err);
      loadedUrl = `fallback-${floorKey}`;
      const fallbackModel = buildProceduralFallbackHouse(floorKey);
      applyScene(fallbackModel, `${label}（尚未放入檔案，目前顯示空間示意與熱點）`, hotspotsConfig);
    }
  }

  async function loadFile(file, hotspotsConfig = []) {
    setText('#houseModelStatusText', `正在解析 ${file.name}…`);
    try {
      const buffer = await file.arrayBuffer();
      const gltf = await loader.parseAsync(buffer, '');
      loadedUrl = file.name;
      applyScene(gltf.scene, file.name, hotspotsConfig);
    } catch (err) {
      console.error('Local house GLB load failed:', err);
      alert('模型載入失敗，請確認檔案為 .glb 格式。');
    }
  }

  // 座標輔助工具：開啟後點擊模型表面即可顯示該點 3D 座標，方便你精準微調標點位置
  $('#housePickCoordBtn')?.addEventListener('click', (e) => {
    pickCoordMode = !pickCoordMode;
    e.currentTarget.classList.toggle('active', pickCoordMode);
    hCanvas.style.cursor = pickCoordMode ? 'crosshair' : 'grab';
    if (pickCoordMode) {
      setText('#houseModelStatusText', '座標輔助已開啟：請直接點擊 3D 模型上的位置以取得 [x, y, z] 座標');
    } else {
      setText('#houseModelStatusText', '已關閉座標輔助模式');
    }
  });

  $('#houseResetCamBtn')?.addEventListener('click', resetCamera);

  hCanvas.addEventListener('pointerdown', (e) => {
    if (!pickCoordMode || !currentModel) return;
    const rect = hCanvas.getBoundingClientRect();
    hPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    hPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    hRaycaster.setFromCamera(hPointer, hCamera);
    const hits = hRaycaster.intersectObject(currentModel, true);
    if (hits.length) {
      const p = hits[0].point;
      const coordStr = `[${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}]`;
      setText('#houseModelStatusText', `點擊位置 3D 座標：${coordStr}（可提供給我幫你精準對齊標點）`);
    }
  });

  function animateHouse() {
    requestAnimationFrame(animateHouse);
    if (hCanvas.style.display !== 'none' && $('#page-house')?.classList.contains('active')) {
      if (flyAnim) {
        flyAnim.progress = Math.min(1, flyAnim.progress + 0.055);
        const ease = 1 - Math.pow(1 - flyAnim.progress, 3);
        hControls.target.lerpVectors(flyAnim.startTarget, flyAnim.endTarget, ease);
        hCamera.position.lerpVectors(flyAnim.startCam, flyAnim.endCam, ease);
        if (flyAnim.progress >= 1) flyAnim = null;
      }
      hControls.update();
      hRenderer.render(hScene, hCamera);
      updateHotspotScreenPositions();
    }
  }

  new ResizeObserver(resizeHouseViewer).observe(hCanvas.parentElement);
  animateHouse();

  houseViewer = {
    resize: resizeHouseViewer,
    loadUrl,
    loadFile,
    openHotspot,
    closeHotspotDrawer,
    resetCamera
  };
  return houseViewer;
}

function renderHouseShowcase(key) {
  const data = houseArchiveData[key];
  if (!data) return;
  currentHouseKey = key;
  currentHousePhotoIdx = 0;

  $$('.house-feature').forEach(card => {
    card.classList.toggle('active', card.dataset.houseKey === key);
  });

  setText('#houseDetailIndex', data.indexLabel);
  setText('#houseDetailKicker', data.kicker);
  setText('#houseDetailTitle', data.title);
  setText('#houseDetailSubtitle', data.subtitle);
  setText('#houseMediaTag', data.mediaTag);
  setText('#houseMediaSub', data.mediaSub);

  const modelSlot = $('#houseModelSlot');
  if (modelSlot) {
    modelSlot.style.display = data.modelSlot ? 'flex' : 'none';
    if (data.modelPath) setText('#houseModelPathCode', data.modelPath);
  }

  setHtml('#houseStoryBlocks', data.stories.map(item => `
    <div class="house-story-item">
      <h4>${escapeHtml(item.heading)}</h4>
      <p>${escapeHtml(item.text)}</p>
    </div>
  `).join(''));

  setHtml('#houseDetailTags', data.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join(''));

  updateHouseMedia(data);
}

function updateHouseMedia(data) {
  const photos = data.photos || [];
  const imgEl = $('#houseShowcaseImg');
  const canvasEl = $('#house3dCanvas');
  const hotspotLayer = $('#houseHotspotLayer');
  const drawerEl = $('#houseHotspotDrawer');
  const switcherEl = $('#housePhotoSwitcher');

  if (data.autoLoadModel && data.modelPath && canvasEl) {
    if (imgEl) imgEl.style.display = 'none';
    canvasEl.style.display = 'block';
    const hv = initHouse3dViewer();
    if (hv) {
      requestAnimationFrame(() => {
        hv.resize();
        hv.loadUrl(data.modelPath, data.modelLabel || data.modelPath, data.hotspots || [], currentHouseKey);
      });
    }
    if (switcherEl) {
      const hotspots = data.hotspots || [];
      switcherEl.innerHTML = `
        <button type="button" class="house-photo-btn active" data-hview="all">全景視角</button>
        ${hotspots.map(hs => `
          <button type="button" class="house-photo-btn" data-hotspot-id="${escapeHtml(hs.id)}">
            ${escapeHtml(hs.number)} · ${escapeHtml(hs.label)}
          </button>
        `).join('')}
      `;
      $$('.house-photo-btn', switcherEl).forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.hview === 'all') {
            $$('.house-photo-btn', switcherEl).forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            hv?.resetCamera();
          } else if (btn.dataset.hotspotId) {
            hv?.openHotspot(btn.dataset.hotspotId, true);
          }
        });
      });
    }
    return;
  }

  if (canvasEl) canvasEl.style.display = 'none';
  if (hotspotLayer) hotspotLayer.style.display = 'none';
  if (drawerEl) drawerEl.style.display = 'none';
  const summaryEl = $('#houseSummaryView');
  if (summaryEl) summaryEl.style.display = 'block';
  if (!photos.length || !imgEl) return;
  imgEl.style.display = 'block';

  const photo = photos[currentHousePhotoIdx % photos.length];
  imgEl.src = photo.src;
  imgEl.alt = photo.caption;
  imgEl.onclick = () => {
    openSingleImageLightbox(photo.src, photo.caption);
  };

  if (switcherEl) {
    switcherEl.innerHTML = photos.map((p, idx) => `
      <button type="button" class="house-photo-btn ${idx === currentHousePhotoIdx ? 'active' : ''}" data-hphoto="${idx}">
        0${idx + 1} · ${escapeHtml(p.caption)}
      </button>
    `).join('');
    $$('.house-photo-btn', switcherEl).forEach(btn => {
      btn.addEventListener('click', () => {
        currentHousePhotoIdx = Number(btn.dataset.hphoto);
        updateHouseMedia(data);
      });
    });
  }
}

$$('.house-feature').forEach(card => {
  card.addEventListener('click', () => {
    const key = card.dataset.houseKey;
    if (key) {
      renderHouseShowcase(key);
      $('#houseShowcase')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
});

$('#houseGlbInput')?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const data = houseArchiveData[currentHouseKey];
  const imgEl = $('#houseShowcaseImg');
  const canvasEl = $('#house3dCanvas');
  if (imgEl) imgEl.style.display = 'none';
  if (canvasEl) canvasEl.style.display = 'block';
  const hv = initHouse3dViewer();
  hv?.resize();
  hv?.loadFile(file, data?.hotspots || []);
});

// =========================================================================
// CHAPTER 03: Two-Stage MapTour Data (Stage 1: Three.js Model -> Stage 2: Orthophoto Map)
// =========================================================================
const mapScales = {
  macro: {
    key: 'macro',
    mode: 'three',
    modelPath: './models/dajia-basin.glb',
    modelLabel: '大甲溪流域大模型',
    subtitle: '第一階段：透過 Blender 3D 流域模型，看見大茅埔與新社台地、谷關、八仙山的空間關係。',
    panelTag: 'MACRO MODEL / 01—04',
    panelHeading: '流域裡的四個地理座標',
    panelHint: '點選座標，認識大茅埔在整個大甲溪水系中的相對位置。',
    panelFootnote: '此階段呈現大甲溪中上游河階與山谷地形的相對關係。',
    cornerTitle: 'DAJIA RIVER BASIN',
    cornerSub: 'MACRO 3D TERRAIN MODEL',
    controlHint: 'DRAG TO ROTATE · SCROLL TO ZOOM',
    captionLeft: '<b>3D 模型視圖</b> 左鍵拖曳旋轉・滾輪縮放・點擊標記',
    captionRight: 'GLB / GLTF 2.0',
    label1: '地理與歷史定位',
    label2: '與大茅埔的空間關係',
    nextBtnText: '拉近視角：進入大茅埔細部導覽 →',
    nextTarget: 'micro',
    pois: [
      {
        id: 'damaopu', marker: 'POI_DAMAOPU', number: '01', title: '大茅埔', short: '扼守山區門戶的防禦型客庄',
        subtitle: '大甲溪中游北岸、海拔約 400 公尺的河階聚落', kicker: 'ALLUVIAL TERRACE',
        culture: '大茅埔位於大甲溪中游河階地上，聚落產業多分布於海拔約 400 公尺等高線一帶。清代因地處原漢交界最前線，由「28 股」客籍先民開鑿大茅埔圳環繞聚落，建構出具備防禦機能的大埔腔客庄。',
        local: '早年大甲溪水量充沛可行船，直到上游興建青山、德基水庫後船運消失；大茅埔正好卡在平緩河谷進入深山峽谷的咽喉處，也是中橫通車時期最繁華的山城補給站。',
        tags: ['河階聚落', '海拔400m等高線', '28股開墾'], demo: [-1.5, 0, -1.6]
      },
      {
        id: 'xinshe', marker: 'POI_XINSHE', number: '02', title: '新社台地', short: '隔溪對望的多層河階群',
        subtitle: '大甲溪南岸著名的階地地形區', kicker: 'RIVER TERRACE GROUP',
        culture: '與東勢大茅埔隔著大甲溪相望的新社台地，是台灣規模最完整的河階群之一。由於台地地勢高亢、缺乏天然地表水源，先民同樣依靠白冷圳等大型水利工程引大甲溪水灌溉。',
        local: '將大茅埔與對岸的新社台地放在同一張流域模型中對照，能清楚看見大甲溪兩岸先民如何順應高低起伏的河階地形，以水圳克服地形限制、發展農業聚落。',
        tags: ['新社河階群', '隔溪對望', '水利智慧'], demo: [-4.2, 0, 4.8]
      },
      {
        id: 'guguan', marker: 'POI_GUGUAN', number: '03', title: '谷關', short: '大甲溪上游峽谷與中橫咽喉',
        subtitle: '沿溪溯源而上的深山河谷聚落', kicker: 'UPSTREAM CANYON',
        culture: '谷關位於大甲溪中上游的深邃峽谷中，自古為泰雅族原住民的生活領域。1956 年東西橫貫公路（台 8 線）開鑿後，谷關成為中橫西段最重要的山區補給站與交通節點。',
        local: '大茅埔正位處從東勢平地通往谷關的必經路線上。築路與伐木工人當年領了工錢便沿溪來到大茅埔的打鐵店與酒家消費，兩地始終處在同一條溪谷經濟動線上。',
        tags: ['中橫公路', '上游峽谷', '族群邊界'], demo: [8.2, 0, -3.2]
      },
      {
        id: 'baxianshan', marker: 'POI_BAXIANSHAN', number: '04', title: '八仙山', short: '日治三大林場與山城林業命脈',
        subtitle: '孕育豐富檜木資源的崇山峻嶺', kicker: 'HISTORIC FORESTRY',
        culture: '八仙山位於大甲溪支流十文溪與佳保溪匯流處上方，擁有豐富的紅檜與扁柏原始林。1915 年起日本政府展開大規模官營伐木，使其與阿里山、太平山並列台灣三大林場。',
        local: '八仙山林場開發期間，大量林業人員與物資沿大甲溪進出山區；連大茅埔民國 48 年羅家老宅的建築檜木，也是初代屋主與父親當年從大甲溪河道中撈取漂流木建成的。',
        tags: ['八仙山林場', '台灣三大林場', '漂流檜木'], demo: [9.6, 0, 1.4]
      }
    ]
  },
  micro: {
    key: 'micro',
    mode: 'maplibre',
    subtitle: '第二階段：結合國土測繪正射航照與防禦路網圖層，走讀大茅埔 5 大聚落地標與東南西北四營空間。',
    panelTag: 'ORTHOPHOTO MAP / 01—09',
    panelHeading: '聚落座標與四營走讀',
    panelHint: '橘色為聚落核心地標，深綠色為東南西北四營空間。',
    panelFootnote: '勾選地圖左上角圖層，可檢視大茅埔的外環水圳、曲折巷道與五營防衛結界。',
    cornerTitle: 'DÀ MǍO PǓ · AERIAL',
    cornerSub: 'NLSC ORTHOPHOTO + DEFENSIVE NETWORK',
    controlHint: 'DRAG TO PAN · SCROLL TO ZOOM',
    captionLeft: '<b>正射航照地圖</b> 左鍵拖曳移動・滾輪縮放・點擊標記與圖片',
    captionRight: 'NLSC PHOTO2 · GEOJSON',
    label1: '空間紋理與文化意義',
    label2: '田野觀察與生活記憶',
    nextBtnText: '← 返回大甲溪流域 3D 模型',
    nextTarget: 'macro',
    pois: [
      {
        id: 'taixing', group: 'landmark', number: '01', title: '泰興宮（太行宮・中營）', short: '兩廟合一與七座國王廟信仰中樞',
        subtitle: '三進式複合信仰空間與精神心臟', kicker: 'CENTRAL CAMP · TEMPLE',
        coords: [120.8420295973619, 24.20245062355313],
        photos: [
          { src: './photo/IMG_20261011_132124.jpg', caption: '泰興宮門口' },
          { src: './photo/IMG_20261011_142249.jpg', caption: '從台八線望泰興宮' },
          { src: './photo/IMG_20261011_132433.jpg', caption: '泰興宮內老照片 1' },
          { src: './photo/IMG_20261011_132854.jpg', caption: '泰興宮內老照片 2' },
          { src: './photo/IMG_20261011_132853.jpg', caption: '泰興宮內老照片 3' },
          { src: './photo/IMG_20261011_133305.jpg', caption: '牛' },
          { src: './photo/IMG_20261011_133318.jpg', caption: '龍' },
          { src: './photo/IMG_20261011_133630.jpg', caption: '大茅埔特色路燈' },
          { src: './photo/IMG_20261011_133640.jpg', caption: '大茅埔特色水溝蓋' }
        ],
        culture: '主祀三山國王並合祀關聖帝君，呈現罕見的「兩廟合一」三進格局，亦為五營信仰的「中營」所在，與外圍六座廟宇共同組成全庄「七座國王廟」的高密度信仰網。建庄時以廟宇為中軸發展對稱街廓，保留豐富木雕與彩繪工藝。',
        local: '廟宇主委在地方的說話份量與里長平起平坐；庄內客家誦經團每逢初一、十五前夕皆以大埔腔客語誦經，三位王爺（四月十二、六月、九月）聖誕與龍神山水祭更是全庄凝聚的核心。',
        tags: ['原有地標', '兩廟合一', '七座國王廟', '大埔腔誦經團']
      },
      {
        id: 'wubei', group: 'landmark', number: '02', title: '屋背山（牛背山）', short: '天然屏障與六子產業山耕田',
        subtitle: '聚落後方的祖山與季節果園', kicker: 'MOUNTAIN BACKDROP',
        coords: [120.8514624118807, 24.202861880312245],
        photos: [],
        culture: '客家聚落重視「背山面水」風水，聚落後方山巒（在地亦稱牛背山）被視為祖山與靠山，象徵藏風聚氣、庇佑人丁興旺與聚落發展。',
        local: '清代曾是隘勇巡防的前線山林；民國 70 年代稻作機械化後，不規則山耕田轉型種植高接梨、梅、桃、李、柿、橘「六子產業」，農民清晨上山赴工寮「DANA」耕作，成為日常風景。',
        tags: ['原有地標', '背山面水', '六子產業', 'DANA工寮']
      },
      {
        id: 'dragon', group: 'landmark', number: '03', title: '龍神', short: '化胎地脈與山水祭祈福水燈',
        subtitle: '安奉於泰興宮後方的山林守護神', kicker: 'LAND & WATER DEITY',
        coords: [120.84267984134426, 24.202350767665408],
        photos: [
          { src: './photo/IMG_20261011_132936.jpg', caption: '龍神照片' }
        ],
        culture: '不同於閩南廟宇神龕下拜虎爺，客家人神龕下安奉「龍神」。泰興宮神龕下設有龍神並一路引脈至後殿化胎與龍神榕，是大埔腔客家聚落最鮮明的文化印記。',
        local: '近年地方團隊、青年與廟方協作，將龍神信仰結合「山水計畫」轉化為祈福放水燈與取水儀式，以文化創意向外界訴說稀有大埔腔客庄的故事。',
        tags: ['原有地標', '化胎龍神', '龍神水燈', '大埔腔客庄']
      },
      {
        id: 'begong', group: 'landmark', number: '04', title: '伯公廟', short: '守護庄頭四方與水脈',
        subtitle: '深入農田與巷口的社區土地公', kicker: 'VILLAGE GUARDIANS',
        coords: [120.83950052925238, 24.203915122481064],
        photos: [
          { src: './photo/IMG_20261011_143046.jpg', caption: '石頭母' }
        ],
        culture: '客家人稱土地公為「伯公」。大茅埔庄頭內外分布多座各司其職的伯公廟與石頭母信仰，與五營將寮共同構成守護庄界、水源與農作的嚴密信仰網絡。',
        local: '農民下田或上山前往「DANA」前、巡水員照看水路時，都會向伯公上香祈求平安順利；對庄民而言，伯公就像住在巷口、每天看顧大家出入的慈祥長輩。',
        tags: ['原有地標', '伯公信仰', '石頭母', '庄頭守護']
      },
      {
        id: 'canal', group: 'landmark', number: '05', title: '洗衣圳', short: '護城河、灌溉與情報交流站',
        subtitle: '大茅埔圳的水利智慧與洗衫坑記憶', kicker: 'THE CANAL & DAILY LIFE',
        coords: [120.83939396544883, 24.203841253498318],
        photos: [
          { src: './photo/IMG_20261011_143221.jpg', caption: '洗衫坑' },
          { src: './photo/IMG_20261011_143447.jpg', caption: '洗衫坑 2' },
          { src: './photo/IMG_20261011_143234.jpg', caption: '洗衫坑解說牌' }
        ],
        culture: '清道光年間開鑿的大茅埔圳（含三角圳水系），外圍環繞聚落作為防禦外敵的「護城河」，分流進入農田成為灌溉命脈，流經家戶門前則成為生活洗滌水道。',
        local: '水圳旁的洗衫坑曾是全庄婦女洗衣、洗菜並交換庄內最新消息的社交中心；如今更是「山水計畫」中串聯水文歷史與環境教育的核心場域。',
        tags: ['原有地標', '大茅埔圳', '洗衫坑', '護城河']
      },
      {
        id: 'camp-east', group: 'camp', number: '06', title: '東營｜巷道與農田水圳', short: '一巷至六巷脈絡與梨想巷弄',
        subtitle: '聚落東側門戶與灌溉系統交界', kicker: 'EAST CAMP · LANES & FARMLAND',
        coords: [120.84206519376518, 24.20344619038062],
        photos: [
          { src: './photo/IMG_20261011_131805.jpg', caption: '東營照片' },
          { src: './photo/IMG_20261011_131759.jpg', caption: '東營解說牌' }
        ],
        culture: '東營周邊由一巷、五巷、六巷等狹窄巷道串聯，保留清代防禦集村的街道轉折格局，外來者需步行方能辨識路徑；在地團隊亦曾攜手東勢高工在此策劃「梨想巷弄」彩繪梨袋展覽。',
        local: '緊鄰農田灌溉水圳，四季可見高接梨（甘露梨、新興梨）與柑橘、柿子園輪作，是結合防禦巷弄與「六子產業」景觀的重要走讀入口。',
        tags: ['四營走讀', '東營', '狹窄巷弄', '梨想巷弄']
      },
      {
        id: 'camp-south', group: 'camp', number: '07', title: '南營｜映月山房（民國48年老宅）', short: '羅家老宅保存美學與藝術駐村',
        subtitle: '無柱承重牆、4米格子梁與小型策展基地', kicker: 'SOUTH CAMP · 1952 HERITAGE HOUSE',
        coords: [120.84097618943092, 24.201615824885465],
        photos: [
          { src: './photo/IMG_20261011_135829.jpg', caption: '南營與映月山房外觀' },
          { src: './photo/IMG_20261011_135844.jpg', caption: '老宅內部木構與展演空間' },
          { src: './photo/IMG_20261011_135819.jpg', caption: '南營解說牌（旁為已消失的南珊門解說牌）' }
        ],
        culture: '建於民國 48 年（約 1952 年）的羅家老宅，團隊耗時 11 個月清理並秉持「保存美學」，保留大甲溪漂流檜木格子梁、防鼠穀藏、蒂芬妮藍長輩房與早期廁所「肥水不流外人田」排水孔痕跡。',
        local: '規劃為藝術家駐村與 10–15 件作品尺度的展覽空間（一樓交流、二樓陳列、夾層休憩），並與東勢高工木工科合作打造花房茶室（詳見第二章「映月山房」）。',
        tags: ['四營走讀', '南營', '民國48年羅家老宅', '保存美學']
      },
      {
        id: 'camp-west', group: 'camp', number: '08', title: '西營｜傳統建築工法觀察點', short: '土埆牆、竹編牆與防鼠通風孔',
        subtitle: '保留早期生活痕跡的活態建築教室', kicker: 'WEST CAMP · VERNACULAR CRAFT',
        coords: [120.8419990381028, 24.20153537565302],
        photos: [
          { src: './photo/IMG_20261011_134740.jpg', caption: '西營照片' },
          { src: './photo/IMG_20261011_135207.jpg', caption: '土牆中到稻穗' },
          { src: './photo/IMG_20261011_134826.jpg', caption: '西營旁的水圳' }
        ],
        culture: '保留較多未大幅整修的原貌：可見土與稻殼混合的土埆牆、竹編夾泥牆、早期鐵製固定帶與牛皮紙材料，展現民國四十年代農村就地取材的營造智慧。',
        local: '牆面設有通風兼防鼠孔洞，室內仍留有柴火灶排氣孔與早期陶製馬桶；因仍有居民生活，參訪時需尊重住戶界線，細看建築局部細節。',
        tags: ['四營走讀', '西營', '土角厝工法', '防鼠通風孔']
      },
      {
        id: 'camp-north', group: 'camp', number: '09', title: '北營｜慶東街與聚落門戶', short: '中橫全盛期商號與客運記憶',
        subtitle: '外圍北營涼亭與四營結界閉環', kicker: 'NORTH CAMP · QINGDONG ST.',
        coords: [120.83953775512751, 24.203980758238327],
        photos: [
          { src: './photo/IMG_20261011_142805.jpg', caption: '北營照片' },
          { src: './photo/IMG_20261011_142815.jpg', caption: '北營解說牌' },
          { src: './photo/IMG_20261011_133622.jpg', caption: '大茅埔街道' },
          { src: './photo/IMG_20261011_142512.jpg', caption: '大茅埔標誌' },
          { src: './photo/IMG_20261011_142516.jpg', caption: '大茅埔地圖（營的名字有誤）' }
        ],
        culture: '北營位於聚落外圍，串聯六巷、七巷與庄內主要交通幹道「慶東街」。由於聚落道路彎曲，從外圍街道無法一眼望穿廟宇，體現防禦隱蔽性。',
        local: '中橫通車全盛期，慶東街一帶曾聚集打鐵工具店、酒家與早期客運售票據點（後轉為便利商店），見證山城從林業、中橫補給站到今日寧靜客庄的變遷。',
        tags: ['四營走讀', '北營', '慶東街', '中橫補給記憶']
      }
    ]
  }
};

const MICRO_DEFAULT_CENTER = [120.8412, 24.2027];
const MICRO_DEFAULT_ZOOM = 16.8;

let currentScaleKey = 'macro';
let activePoiIndex = 0;
let activePhotoIndex = 0;
let currentGroupFilter = 'all';
let markerObjects = new Map();
let modelRoot = null;
let isDemo = true;

// =========================================================================
// 1. THREE.JS 引擎（負責 PART 01 大甲溪流域 3D 模型）
// =========================================================================
const canvas = $('#terrainCanvas');
const viewer = $('#viewerFrame');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdce5d8);
scene.fog = new THREE.Fog(0xdce5d8, 65, 190);
const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 2000);
camera.position.set(20, 18, 24);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.minDistance = 8;
controls.maxDistance = 90;
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(0, 1, 0);

scene.add(new THREE.HemisphereLight(0xf5f5e7, 0x70826c, 2.0));
const sun = new THREE.DirectionalLight(0xfff0d5, 2.15);
sun.position.set(-12, 24, 12);
scene.add(sun);
const fillLight = new THREE.DirectionalLight(0xdde8fa, 0.7);
fillLight.position.set(15, 8, -15);
scene.add(fillLight);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let clickablePins = [];
const demoGroup = new THREE.Group();
scene.add(demoGroup);

function getMacroDemoHeight(x, z) {
  const riverZ = -0.35 * x + 0.6 * Math.sin(x * 0.25);
  const distRiver = Math.abs(z - riverZ);
  const valley = Math.min(1.6, distRiver * 0.34);
  const guguanPeak = 3.2 * Math.exp(-Math.pow((x - 9.5) / 4.8, 2)) * Math.exp(-Math.pow((z + 3.5) / 5.2, 2));
  const northRidge = 1.4 * Math.exp(-Math.pow((z + 7.2) / 3.5, 2));
  const xinsheTerrace = z > 2.2 && x < 2 ? 0.55 : 0;
  return Math.max(0.05, valley + guguanPeak + northRidge + xinsheTerrace + 0.18 * Math.sin(x * 0.45) * Math.cos(z * 0.4));
}

function buildMacroDemoTerrain() {
  while (demoGroup.children.length) {
    const child = demoGroup.children[0];
    if (child.geometry) child.geometry.dispose();
    if (child.material) child.material.dispose();
    demoGroup.remove(child);
  }
  const geometry = new THREE.PlaneGeometry(26, 21, 100, 84);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  const colors = [];
  const low = new THREE.Color(0x799177), mid = new THREE.Color(0xa8b28b), high = new THREE.Color(0xc7be98);
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), z = positions.getZ(i);
    const h = getMacroDemoHeight(x, z);
    positions.setY(i, h);
    const color = h < 1.05 ? low.clone().lerp(mid, Math.max(0, h / 1.05)) : mid.clone().lerp(high, Math.min(1, (h - 1.05) / 3.8));
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  demoGroup.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));

  const waterPts = [
    new THREE.Vector3(-12.5, getMacroDemoHeight(-12.5, 4.4) + 0.08, 4.4),
    new THREE.Vector3(-6, getMacroDemoHeight(-6, 1.8) + 0.08, 1.8),
    new THREE.Vector3(0, getMacroDemoHeight(0, 0.2) + 0.08, 0.2),
    new THREE.Vector3(6, getMacroDemoHeight(6, -1.7) + 0.08, -1.7),
    new THREE.Vector3(12.5, getMacroDemoHeight(12.5, -4.3) + 0.08, -4.3)
  ];
  demoGroup.add(new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(waterPts), 100, 0.34, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x5d94a8, roughness: 0.25 })
  ));
  demoGroup.visible = true;
  clearPins();
  for (const poi of mapScales.macro.pois) {
    createPin(poi, new THREE.Vector3(poi.demo[0], getMacroDemoHeight(poi.demo[0], poi.demo[2]) + 0.12, poi.demo[2]));
  }
  isDemo = true;
  setText('#demoNotice', 'DEMO TERRAIN · 大甲溪流域示意地形');
  if ($('#demoNotice')) $('#demoNotice').style.display = 'block';
}

function createPin(poi, position) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.userData.poiId = poi.id;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.55, 8), new THREE.MeshStandardMaterial({ color: 0x9a694c, roughness: 0.75 }));
  stem.position.y = 0.3;
  stem.userData.poiId = poi.id;
  const bead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 14), new THREE.MeshStandardMaterial({ color: 0xc77c57, emissive: 0x5a2411, emissiveIntensity: 0.24, roughness: 0.38 }));
  bead.position.y = 0.65;
  bead.userData.poiId = poi.id;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 24), new THREE.MeshBasicMaterial({ color: 0xf2e7cd }));
  ring.position.y = 0.65;
  ring.rotation.x = Math.PI / 2;
  ring.userData.poiId = poi.id;
  group.add(stem, bead, ring);
  group.traverse(obj => { if (obj.isMesh) clickablePins.push(obj); });
  scene.add(group);
  markerObjects.set(poi.id, group);
}

function clearPins() {
  for (const group of markerObjects.values()) {
    group.traverse(obj => { if (obj.isMesh) { obj.geometry.dispose(); obj.material.dispose(); } });
    scene.remove(group);
  }
  markerObjects.clear();
  clickablePins = [];
}

function clearLoadedModel() {
  if (modelRoot) {
    scene.remove(modelRoot);
    modelRoot = null;
  }
}

function fitCameraToObject(object) {
  if (!object) return;
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 1);
  const distance = maxDim * 1.15;
  controls.target.copy(center);
  camera.position.set(center.x + distance * 0.82, center.y + distance * 0.72, center.z + distance * 0.95);
  camera.near = Math.max(0.01, maxDim / 1000);
  camera.far = maxDim * 30;
  camera.updateProjectionMatrix();
  controls.minDistance = maxDim * 0.22;
  controls.maxDistance = maxDim * 5;
  controls.update();
}

function loadGltfScene(gltfScene, label = '大甲溪流域大模型') {
  clearPins();
  clearLoadedModel();
  demoGroup.visible = false;
  modelRoot = gltfScene;
  scene.add(modelRoot);
  modelRoot.updateMatrixWorld(true);

  const bounds = new THREE.Box3().setFromObject(modelRoot);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 1);
  const scale = 28 / maxDim;
  modelRoot.scale.multiplyScalar(scale);
  modelRoot.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
  modelRoot.updateMatrixWorld(true);

  const found = new Map();
  modelRoot.traverse(object => {
    const objectName = (object.name || '').trim().toUpperCase();
    const poi = mapScales.macro.pois.find(item => item.marker === objectName);
    if (poi && !found.has(poi.id)) {
      const worldPosition = new THREE.Vector3();
      object.getWorldPosition(worldPosition);
      found.set(poi.id, worldPosition.clone());
      object.visible = false;
    }
  });

  for (const poi of mapScales.macro.pois) {
    const pos = found.get(poi.id);
    if (pos) createPin(poi, pos);
  }
  isDemo = false;
  if ($('#demoNotice')) $('#demoNotice').style.display = 'none';
  setText('#modelStatus', `${label}已載入 · ${found.size}/4 個定位點完成`);
  fitCameraToObject(modelRoot);
  if (currentScaleKey === 'macro') renderPoi(0);
}

const gltfLoader = new GLTFLoader();
async function loadLocalGlb(file) {
  if (!file) return;
  setText('#modelStatus', '正在載入模型…');
  $('#viewerLoading')?.classList.remove('hidden');
  try {
    const buffer = await file.arrayBuffer();
    const gltf = await gltfLoader.parseAsync(buffer, '');
    loadGltfScene(gltf.scene, file.name);
  } catch (error) {
    console.error('GLB load failed:', error);
    alert('模型載入失敗。請確認匯出格式為 glTF Binary（.glb）。');
  } finally {
    $('#viewerLoading')?.classList.add('hidden');
  }
}
$('#modelUpload')?.addEventListener('change', event => loadLocalGlb(event.target.files?.[0]));

// =========================================================================
// 2. 全螢幕燈箱與多圖輪播控制（支援地圖 POI 與映月山房共用）
// =========================================================================
let lightboxZoomed = false;
let lightboxMode = 'poi'; // 'poi' | 'house'

function ensureLightboxDom() {
  let lb = $('#photoLightbox');
  if (lb) return lb;

  if (!$('#dynamicLightboxStyles')) {
    const style = document.createElement('style');
    style.id = 'dynamicLightboxStyles';
    style.textContent = `
      .photo-lightbox {
        position: fixed;
        inset: 0;
        z-index: 9999;
        display: none;
        align-items: center;
        justify-content: center;
        background: rgba(16, 20, 18, 0.92);
        backdrop-filter: blur(6px);
        padding: 24px;
      }
      .photo-lightbox.open { display: flex; }
      .photo-lightbox-inner {
        position: relative;
        max-width: 92vw;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 12px;
      }
      .photo-lightbox-stage {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        max-width: 92vw;
        max-height: 80vh;
        overflow: auto;
      }
      #lightboxImg {
        max-width: 90vw;
        max-height: 78vh;
        object-fit: contain;
        border-radius: 10px;
        box-shadow: 0 18px 48px rgba(0,0,0,0.55);
        cursor: zoom-in;
        transition: transform 0.25s ease;
        user-select: none;
      }
      #lightboxImg.is-zoomed {
        max-width: none;
        max-height: none;
        transform: scale(1.7);
        transform-origin: center center;
        cursor: zoom-out;
      }
      .photo-lightbox-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        width: 100%;
        color: #f4efe6;
        font-size: 0.95rem;
        padding: 4px 8px;
      }
      .photo-lightbox-hint {
        font-size: 0.82rem;
        opacity: 0.78;
      }
      .photo-lightbox-btn {
        position: fixed;
        background: rgba(255,255,255,0.14);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.28);
        border-radius: 999px;
        width: 44px;
        height: 44px;
        font-size: 1.25rem;
        cursor: pointer;
        display: grid;
        place-items: center;
        transition: background 0.2s;
        z-index: 10000;
      }
      .photo-lightbox-btn:hover { background: rgba(255,255,255,0.28); }
      #lightboxClose { top: 20px; right: 24px; }
      #lightboxPrev { left: 20px; top: 50%; transform: translateY(-50%); }
      #lightboxNext { right: 20px; top: 50%; transform: translateY(-50%); }
      #galleryImg { cursor: zoom-in; }
    `;
    document.head.appendChild(style);
  }

  lb = document.createElement('div');
  lb.id = 'photoLightbox';
  lb.className = 'photo-lightbox';
  lb.innerHTML = `
    <button id="lightboxClose" class="photo-lightbox-btn" type="button" aria-label="關閉放大檢視">✕</button>
    <button id="lightboxPrev" class="photo-lightbox-btn" type="button" aria-label="上一張照片">‹</button>
    <button id="lightboxNext" class="photo-lightbox-btn" type="button" aria-label="下一張照片">›</button>
    <div class="photo-lightbox-inner">
      <div class="photo-lightbox-stage">
        <img id="lightboxImg" src="" alt="放大圖片" />
      </div>
      <div class="photo-lightbox-bar">
        <span id="lightboxCaption"></span>
        <span class="photo-lightbox-hint">點擊圖片可切換 1.7x 放大・按 ESC 關閉</span>
      </div>
    </div>
  `;
  document.body.appendChild(lb);

  $('#lightboxClose', lb)?.addEventListener('click', closeLightbox);
  lb.addEventListener('click', (e) => {
    if (e.target === lb || e.target.classList.contains('photo-lightbox-stage')) closeLightbox();
  });
  $('#lightboxImg', lb)?.addEventListener('click', (e) => {
    e.stopPropagation();
    lightboxZoomed = !lightboxZoomed;
    e.currentTarget.classList.toggle('is-zoomed', lightboxZoomed);
  });
  $('#lightboxPrev', lb)?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (lightboxMode === 'poi') {
      activePhotoIndex--;
      const poi = mapScales[currentScaleKey].pois[activePoiIndex];
      updateGallery(poi);
      openLightboxForCurrentPhoto(poi);
    } else {
      const hData = houseArchiveData[currentHouseKey];
      currentHousePhotoIdx = (currentHousePhotoIdx - 1 + hData.photos.length) % hData.photos.length;
      updateHouseMedia(hData);
      openSingleImageLightbox(hData.photos[currentHousePhotoIdx].src, hData.photos[currentHousePhotoIdx].caption, hData.photos.length > 1);
    }
  });
  $('#lightboxNext', lb)?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (lightboxMode === 'poi') {
      activePhotoIndex++;
      const poi = mapScales[currentScaleKey].pois[activePoiIndex];
      updateGallery(poi);
      openLightboxForCurrentPhoto(poi);
    } else {
      const hData = houseArchiveData[currentHouseKey];
      currentHousePhotoIdx = (currentHousePhotoIdx + 1) % hData.photos.length;
      updateHouseMedia(hData);
      openSingleImageLightbox(hData.photos[currentHousePhotoIdx].src, hData.photos[currentHousePhotoIdx].caption, hData.photos.length > 1);
    }
  });

  return lb;
}

function openSingleImageLightbox(src, caption, hasMultiple = false) {
  lightboxMode = 'house';
  const lb = ensureLightboxDom();
  lightboxZoomed = false;
  const lbImg = $('#lightboxImg', lb);
  if (lbImg) {
    lbImg.classList.remove('is-zoomed');
    lbImg.src = src;
    lbImg.alt = caption || '';
  }
  setText('#lightboxCaption', caption || '');
  const hPhotos = houseArchiveData[currentHouseKey]?.photos || [];
  const showArrows = hasMultiple || hPhotos.length > 1;
  if ($('#lightboxPrev', lb)) $('#lightboxPrev', lb).style.display = showArrows ? 'grid' : 'none';
  if ($('#lightboxNext', lb)) $('#lightboxNext', lb).style.display = showArrows ? 'grid' : 'none';
  lb.classList.add('open');
}

function openLightboxForCurrentPhoto(poi) {
  lightboxMode = 'poi';
  const photos = poi?.photos || [];
  if (!photos.length) return;
  const lb = ensureLightboxDom();
  const idx = (activePhotoIndex + photos.length) % photos.length;
  const item = photos[idx];

  lightboxZoomed = false;
  const lbImg = $('#lightboxImg', lb);
  if (lbImg) {
    lbImg.classList.remove('is-zoomed');
    lbImg.src = item.src;
    lbImg.alt = item.caption || poi.title;
  }
  const countPrefix = photos.length > 1 ? `(${idx + 1}/${photos.length}) ` : '';
  setText('#lightboxCaption', `${countPrefix}${item.caption || poi.title}`);
  if ($('#lightboxPrev', lb)) $('#lightboxPrev', lb).style.display = photos.length > 1 ? 'grid' : 'none';
  if ($('#lightboxNext', lb)) $('#lightboxNext', lb).style.display = photos.length > 1 ? 'grid' : 'none';
  lb.classList.add('open');
}

function closeLightbox() {
  lightboxZoomed = false;
  $('#lightboxImg')?.classList.remove('is-zoomed');
  $('#photoLightbox')?.classList.remove('open');
}

document.addEventListener('keydown', (e) => {
  const lb = $('#photoLightbox');
  if (!lb?.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') $('#lightboxPrev')?.click();
  if (e.key === 'ArrowRight') $('#lightboxNext')?.click();
});

function updateGallery(poi) {
  const gallery = $('#poiGallery');
  if (!gallery) return;
  const photos = poi.photos || [];
  if (!photos.length) {
    gallery.style.display = 'none';
    return;
  }
  activePhotoIndex = (activePhotoIndex + photos.length) % photos.length;
  const item = photos[activePhotoIndex];
  const imgEl = $('#galleryImg');
  if (imgEl) {
    imgEl.src = item.src;
    imgEl.alt = item.caption || poi.title;
    imgEl.title = '點擊放大檢視圖片';
    imgEl.style.cursor = 'zoom-in';
    imgEl.onclick = () => openLightboxForCurrentPhoto(poi);
  }
  setText('#galleryCaptionText', item.caption || '');
  setText('#galleryCount', `${activePhotoIndex + 1} / ${photos.length}`);
  if ($('#galleryPrev')) $('#galleryPrev').style.display = photos.length > 1 ? 'grid' : 'none';
  if ($('#galleryNext')) $('#galleryNext').style.display = photos.length > 1 ? 'grid' : 'none';
  gallery.style.display = 'block';
}
$('#galleryPrev')?.addEventListener('click', () => {
  activePhotoIndex--;
  updateGallery(mapScales[currentScaleKey].pois[activePoiIndex]);
});
$('#galleryNext')?.addEventListener('click', () => {
  activePhotoIndex++;
  updateGallery(mapScales[currentScaleKey].pois[activePoiIndex]);
});

// =========================================================================
// 3. MAPLIBRE GL JS 地圖引擎（高解析正射影像 + 防禦聚落結構圖層）
// =========================================================================
let mlMap = null;
const mlMarkers = new Map();

function addDefensiveStructureLayers(map) {
  const structureGeoJson = {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: { layerType: 'canal' },
        geometry: {
          type: 'LineString',
          coordinates: [
            [120.839177, 24.204577],
            [120.839380, 24.203808],
            [120.839531, 24.201846],
            [120.842430, 24.201336],
            [120.842482, 24.203785],
            [120.842215, 24.204291]
          ]
        }
      },
      {
        type: 'Feature',
        properties: { layerType: 'lanes' },
        geometry: {
          type: 'MultiLineString',
          coordinates: [
            [[120.842091, 24.203404], [120.842067, 24.202862], [120.842138, 24.202742], [120.842117, 24.202505], [120.841940, 24.202517], [120.841970, 24.202336], [120.842137, 24.202311], [120.842013, 24.201420]],
            [[120.841563, 24.203420], [120.841524, 24.202926], [120.841487, 24.202477], [120.841419, 24.202474], [120.841362, 24.201881], [120.841299, 24.201777], [120.841277, 24.201618]],
            [[120.840919, 24.203500], [120.840839, 24.203183], [120.840879, 24.203073], [120.840796, 24.202580], [120.840718, 24.202145], [120.840768, 24.201985], [120.840667, 24.201544]],
            [[120.841987, 24.202415], [120.840797, 24.202577], [120.840671, 24.202561], [120.840137, 24.202612], [120.839804, 24.202844]]
          ]
        }
      },
      {
        type: 'Feature',
        properties: { layerType: 'camps' },
        geometry: {
          type: 'Polygon',
          coordinates: [[
            [120.83953775512751, 24.203980758238327],
            [120.84206519376518, 24.20344619038062],
            [120.8419990381028,  24.20153537565302],
            [120.84097618943092, 24.201615824885465],
            [120.83953775512751, 24.203980758238327]
          ]]
        }
      }
    ]
  };

  map.addSource('damaopu-structure', { type: 'geojson', data: structureGeoJson });

  map.addLayer({
    id: 'layer-camps', type: 'line', source: 'damaopu-structure',
    filter: ['==', ['get', 'layerType'], 'camps'],
    paint: { 'line-color': '#d8bb87', 'line-width': 2.5, 'line-dasharray': [3, 2] }
  });
  map.addLayer({
    id: 'layer-canal', type: 'line', source: 'damaopu-structure',
    filter: ['==', ['get', 'layerType'], 'canal'],
    paint: { 'line-color': '#56a8c7', 'line-width': 4, 'line-opacity': 0.92 }
  });
  map.addLayer({
    id: 'layer-lanes', type: 'line', source: 'damaopu-structure',
    filter: ['==', ['get', 'layerType'], 'lanes'],
    paint: { 'line-color': '#e07a5f', 'line-width': 3 }
  });
}

$$('#layerControlBox input[data-layer]').forEach(checkbox => {
  checkbox.addEventListener('change', () => {
    if (!mlMap) return;
    const layerId = checkbox.dataset.layer;
    if (mlMap.getLayer(layerId)) {
      mlMap.setLayoutProperty(layerId, 'visibility', checkbox.checked ? 'visible' : 'none');
    }
  });
});

function initMapLibre() {
  if (mlMap) {
    mlMap.resize();
    return;
  }
  mlMap = new maplibregl.Map({
    container: 'maplibreContainer',
    center: MICRO_DEFAULT_CENTER,
    zoom: MICRO_DEFAULT_ZOOM,
    pitch: 0,
    bearing: 0,
    style: {
      version: 8,
      sources: {
        nlscPhoto: {
          type: 'raster',
          tiles: ['https://wmts.nlsc.gov.tw/wmts/PHOTO2/default/GoogleMapsCompatible/{z}/{y}/{x}'],
          tileSize: 256,
          maxzoom: 18,
          attribution: '© 內政部國土測繪中心'
        }
      },
      layers: [
        { id: 'nlsc-photo-layer', type: 'raster', source: 'nlscPhoto' }
      ]
    }
  });

  mlMap.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'bottom-right');
  mlMap.on('load', () => addDefensiveStructureLayers(mlMap));

  mapScales.micro.pois.forEach((poi, idx) => {
    const el = document.createElement('div');
    el.className = `ml-pin ${poi.group === 'camp' ? 'is-camp' : ''}`;
    el.innerHTML = `<div class="ml-pin-badge">${poi.number} ${escapeHtml(poi.title.split('｜')[0])}</div><div class="ml-pin-dot"></div>`;
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      renderPoi(idx);
    });

    const marker = new maplibregl.Marker({ element: el, anchor: 'bottom' })
      .setLngLat(poi.coords)
      .addTo(mlMap);

    mlMarkers.set(poi.id, { marker, el, group: poi.group });
  });
}

// =========================================================================
// 4. 雙階段切換、左側分類篩選與導覽控制
// =========================================================================
function buildPoiListHtml(scaleData) {
  const filterHtml = scaleData.key === 'micro' ? `
    <div class="poi-filter-bar">
      <button class="poi-filter-btn ${currentGroupFilter === 'all' ? 'active' : ''}" data-filter="all">全部 (9)</button>
      <button class="poi-filter-btn ${currentGroupFilter === 'landmark' ? 'active' : ''}" data-filter="landmark">聚落地標 (5)</button>
      <button class="poi-filter-btn ${currentGroupFilter === 'camp' ? 'active' : ''}" data-filter="camp">四營走讀 (4)</button>
    </div>
  ` : '';

  const listItems = scaleData.pois
    .map((poi, idx) => ({ poi, idx }))
    .filter(({ poi }) => scaleData.key !== 'micro' || currentGroupFilter === 'all' || poi.group === currentGroupFilter)
    .map(({ poi, idx }) => `
      <button class="poi-button" data-poi="${poi.id}" data-idx="${idx}">
        <span class="poi-index">${poi.number}</span>
        <span class="poi-name">${escapeHtml(poi.title)}<small>${escapeHtml(poi.short)}</small></span>
        <span class="poi-arrow">↗</span>
      </button>
    `).join('');

  setHtml('#poiList', filterHtml + listItems);

  $$('.poi-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentGroupFilter = btn.dataset.filter;
      buildPoiListHtml(scaleData);
      $$('.poi-button').forEach(b => b.classList.toggle('selected', Number(b.dataset.idx) === activePoiIndex));
      mlMarkers.forEach(item => {
        const show = currentGroupFilter === 'all' || item.group === currentGroupFilter;
        item.el.style.display = show ? 'flex' : 'none';
      });
    });
  });

  $$('.poi-button').forEach(button => {
    button.addEventListener('click', () => renderPoi(Number(button.dataset.idx)));
  });
}

async function switchScale(scaleKey) {
  currentScaleKey = scaleKey;
  const scaleData = mapScales[scaleKey];

  $$('.scale-tab').forEach(tab => {
    const isActive = tab.dataset.scale === scaleKey;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  setText('#mapSubtitle', scaleData.subtitle);
  setText('#panelScaleTag', scaleData.panelTag);
  setText('#panelHeading', scaleData.panelHeading);
  setText('#panelHint', scaleData.panelHint);
  setText('#panelFootnote', scaleData.panelFootnote);
  setText('#viewerCornerTitle', scaleData.cornerTitle);
  setText('#viewerCornerSub', scaleData.cornerSub);
  setText('#viewerControlHint', scaleData.controlHint);
  setHtml('#viewerCaptionLeft', scaleData.captionLeft);
  setText('#viewerCaptionRight', scaleData.captionRight);
  setText('#detailLabel1', scaleData.label1);
  setText('#detailLabel2', scaleData.label2);

  const nextBtn = $('#switchScaleBtn');
  if (nextBtn) {
    nextBtn.textContent = scaleData.nextBtnText;
    nextBtn.classList.toggle('is-back', scaleKey === 'micro');
  }

  buildPoiListHtml(scaleData);

  if (scaleData.mode === 'three') {
    if ($('#maplibreContainer')) $('#maplibreContainer').style.display = 'none';
    if ($('#layerControlBox')) $('#layerControlBox').style.display = 'none';
    if ($('#terrainCanvas')) $('#terrainCanvas').style.display = 'block';
    if ($('#uploadGlbLabel')) $('#uploadGlbLabel').style.display = 'inline-block';
    resizeRenderer();

    if (!modelRoot) {
      $('#viewerLoading')?.classList.remove('hidden');
      buildMacroDemoTerrain();
      fitCameraToObject(demoGroup);
      try {
        const gltf = await gltfLoader.loadAsync(scaleData.modelPath);
        if (currentScaleKey === 'macro') loadGltfScene(gltf.scene, scaleData.modelLabel);
      } catch {
        setText('#modelStatus', '尚未放入 dajia-basin.glb，顯示示意地形');
      } finally {
        $('#viewerLoading')?.classList.add('hidden');
      }
    } else {
      if ($('#demoNotice')) $('#demoNotice').style.display = 'none';
      setText('#modelStatus', `${scaleData.modelLabel}已載入 · 4 個定位點完成`);
      fitCameraToObject(modelRoot);
      $('#viewerLoading')?.classList.add('hidden');
    }
    renderPoi(0);
  } else {
    if ($('#terrainCanvas')) $('#terrainCanvas').style.display = 'none';
    if ($('#uploadGlbLabel')) $('#uploadGlbLabel').style.display = 'none';
    if ($('#demoNotice')) $('#demoNotice').style.display = 'none';
    $('#viewerLoading')?.classList.add('hidden');
    if ($('#maplibreContainer')) $('#maplibreContainer').style.display = 'block';
    if ($('#layerControlBox')) $('#layerControlBox').style.display = 'block';
    setText('#modelStatus', '國土測繪正射航照與聚落防禦圖層已載入');

    renderPoi(0, false);
    initMapLibre();
    requestAnimationFrame(() => {
      if (mlMap) {
        mlMap.resize();
        renderPoi(0, true);
      }
    });
  }
}

function renderPoi(index, moveCamera = true) {
  const scaleData = mapScales[currentScaleKey];
  const pois = scaleData.pois;
  const total = String(pois.length).padStart(2, '0');
  activePoiIndex = (index + pois.length) % pois.length;
  const poi = pois[activePoiIndex];

  setText('#detailIndex', `PLACE ${poi.number} / ${total}`);
  setText('#detailKicker', poi.kicker);
  setText('#detailTitle', poi.title);
  setText('#detailSubtitle', poi.subtitle);
  setText('#detailCulture', poi.culture);
  setText('#detailLocal', poi.local);
  setHtml('#detailTags', poi.tags.map(tag => `<span>${escapeHtml(tag)}</span>`).join(''));
  setText('#detailCount', `${poi.number} — ${total}`);
  $$('.poi-button').forEach(button => button.classList.toggle('selected', Number(button.dataset.idx) === activePoiIndex));

  activePhotoIndex = 0;
  updateGallery(poi);

  if (!moveCamera) return;

  if (scaleData.mode === 'three') {
    const marker = markerObjects.get(poi.id);
    if (marker) {
      const worldPos = new THREE.Vector3();
      marker.getWorldPosition(worldPos);
      controls.target.lerp(worldPos, 0.25);
      const offset = camera.position.clone().sub(controls.target);
      camera.position.copy(worldPos).add(offset.length() ? offset.normalize().multiplyScalar(Math.max(8, offset.length())) : new THREE.Vector3(8, 8, 10));
      controls.update();
    }
  } else if (mlMap) {
    mlMarkers.forEach((item, id) => {
      item.el.classList.toggle('active', id === poi.id);
    });
    mlMap.easeTo({
      center: poi.coords,
      zoom: poi.id === 'wubei' ? 15.6 : 17.0,
      duration: 800
    });
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

$$('.scale-tab').forEach(tab => tab.addEventListener('click', () => {
  if (tab.dataset.scale !== currentScaleKey) switchScale(tab.dataset.scale);
}));
$('#switchScaleBtn')?.addEventListener('click', () => switchScale(mapScales[currentScaleKey].nextTarget));
$('#prevPoi')?.addEventListener('click', () => renderPoi(activePoiIndex - 1));
$('#nextPoi')?.addEventListener('click', () => renderPoi(activePoiIndex + 1));

$('#resetView')?.addEventListener('click', () => {
  if (currentScaleKey === 'macro') {
    fitCameraToObject(isDemo ? demoGroup : modelRoot);
  } else if (mlMap) {
    mlMap.easeTo({ center: MICRO_DEFAULT_CENTER, zoom: MICRO_DEFAULT_ZOOM, pitch: 0, bearing: 0, duration: 700 });
  }
});

canvas.addEventListener('pointerdown', event => {
  if (currentScaleKey !== 'macro') return;
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickablePins, false);
  if (hits.length) {
    const poiId = hits[0].object.userData.poiId;
    const index = mapScales.macro.pois.findIndex(poi => poi.id === poiId);
    if (index >= 0) renderPoi(index);
  }
});

function resizeRenderer() {
  const width = Math.max(1, viewer.clientWidth);
  const height = Math.max(1, viewer.clientHeight);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
const resizeObserver = new ResizeObserver(() => {
  resizeRenderer();
  if (mlMap) mlMap.resize();
});
resizeObserver.observe(viewer);
window.addEventListener('resize', () => {
  resizeRenderer();
  if (mlMap) mlMap.resize();
});

function animate() {
  requestAnimationFrame(animate);
  if (currentScaleKey === 'macro') {
    controls.update();
    renderer.render(scene, camera);
  }
}

ensureLightboxDom();
renderHouseShowcase('history');
resizeRenderer();
animate();
switchScale('macro');
