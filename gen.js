/* 随机咒语生成器：每个词条写成 "英文|中文"，英文为空表示「不加」 */
(function () {
  const PRE = "male, 1boy, solo, male focus, centered composition, face in the center or upper third of the frame";
  const MALE = "masculine features, broad shoulders, adam's apple";
  const NO = "--no woman, girl, female, breasts, feminine face, makeup, plain background, simple background, off-center face, face at bottom of frame, cropped head, head out of frame";
  const MODEL = {
    niji7: { words: "semi-realistic anime style, 2.5D painterly, korean manhwa aesthetic, painted, porcelain pale skin, flushed nose tip, sharp jawline, detailed hair strands, depth of field", params: "--ar 3:4 --niji 7 --raw --s 200" },
    niji: { words: "semi-realistic anime style, 2.5D painterly, korean manhwa aesthetic, porcelain pale skin, flushed nose tip, sharp jawline, detailed hair strands", params: "--ar 3:4 --niji 6 --style raw --s 200" },
    v7: { words: "semi-realistic digital painting, between anime and photorealistic, flawless porcelain pale skin with subtle blush, sharp jawline, detailed hair strands", params: "--ar 3:4 --v 7 --style raw --s 250" }
  };

  /* 分类：key, 中文名, 取几个 */
  const CATS = [
    ["framing", "景别", 1], ["angle", "镜头角度", 1], ["identity", "身份年龄", 1],
    ["hairColor", "发色", 1], ["hairStyle", "发型", 1], ["eyes", "眼睛", 1],
    ["accessory", "配饰", 1], ["outfit", "着装", 1], ["special", "风格专属", 1],
    ["expression", "表情", 1], ["gaze", "眼神", 1], ["action", "动作", 1],
    ["scene", "场景", 1], ["objects", "背景物件", 3], ["light", "光线", 1], ["palette", "色调", 1]
  ];

  const COMMON = {
    framing: ["waist up shot|到腰半身", "upper body shot from chest up|到胸半身"],
    angle: ["eye level front view|平视正面", "slight three-quarter view|微侧四分之三", "slightly low angle|微仰拍（压迫感）", "slightly high angle|微俯拍（他抬眼看你）"],
    gaze: ["looking straight at viewer|直视镜头", "looking down at viewer|垂眼看你", "glancing sideways at viewer|斜眼看你", "looking up at viewer through his bangs|透过刘海抬眼看你"]
  };

  const MODERN = Object.assign({}, COMMON, {
    hairColor: ["jet black|纯黑", "black|黑", "dark brown|深棕", "ash grey|烟灰", "silver white|银白", "platinum blonde|铂金", "wine red|酒红", "blue-black|蓝黑"],
    hairStyle: ["messy layered hair with bangs covering his eyes|碎发遮眼", "slicked back hair with loose strands on forehead|背头留碎发", "wolf cut hair|狼尾", "short tousled hair|短乱发", "side-parted hair|侧分", "messy hair reaching the neck|及颈长碎发", "wet messy hair|湿发"],
    eyes: ["narrow half-lidded eyes|狭长半眯眼", "sharp cold eyes|锐利冷眼", "droopy gentle eyes|下垂温柔眼", "deep dark eyes|深邃黑眸", "grey eyes|灰眸", "tired eyes with faint dark circles|倦眼黑眼圈"],
    accessory: ["thin gold-rimmed glasses|金丝眼镜", "black-rimmed glasses|黑框眼镜", "silver rimless glasses|无框眼镜", "silver ear piercings|银耳钉", "single cross earring|十字耳坠", "silver chain necklace|银链项链", "black choker|黑色颈链", "silver rings on his fingers|银戒指", "luxury wristwatch|名表", "beauty mark under his eye|泪痣", "small scar on his cheekbone|颧骨小疤", "band-aid on his cheek|脸上创可贴", "|无配饰"],
    expression: ["cold expressionless face|冷脸无表情", "serious frown|皱眉严肃", "faint smirk|浅浅坏笑", "gentle smile|温柔浅笑", "seductive half smile|撩人半笑", "indifferent look|漫不经心", "slightly parted lips|微张唇", "provocative grin showing teeth|挑衅露齿笑"],
    action: ["hand touching his jaw|手托下颌", "running a hand through his hair|手拨头发", "hand near his mouth|手放嘴边", "resting his chin on his hand|手撑下巴", "adjusting his collar|整理领口", "arms crossed|双手抱胸", "leaning forward toward viewer|身体前倾靠近你", "finger pressed to his lips|手指抵唇"],
    light: ["low-key cinematic lighting|低调电影光", "soft window side light|窗边侧光", "rim light|轮廓光", "dramatic side lighting|强侧光", "soft diffused light|柔光"],
    palette: ["desaturated muted cool tones|低饱和冷调", "nearly monochrome black and white with faint warm skin tone|近黑白留肤色", "desaturated cool grey palette|冷灰调", "muted warm sepia tones|暖褐复古"]
  });

  const ANCIENT = Object.assign({}, COMMON, {
    hairColor: ["black|黑", "jet black|纯黑", "silver white|银白", "snow white|雪白", "ink black with a silver streak|黑发一缕银"],
    hairStyle: ["very long straight hair flowing down|及腰长直发", "long hair in a high ponytail tied with ribbon|高马尾束带", "half-up long hair with a jade hairpin|半束发玉簪", "long hair under a jade crown with loose strands|玉冠束发留碎发", "loose long messy hair|散乱长发"],
    eyes: ["cold phoenix eyes|冷凤眼", "narrow half-lidded eyes|狭长半眯眼", "pale silver eyes|浅银眸", "peach blossom eyes|桃花眼", "deep dark eyes|深邃黑眸"],
    accessory: ["red cinnabar mark between his brows|眉心朱砂", "jade pendant at his waist|腰间玉佩", "tassel earring|流苏耳坠", "silver forehead ornament|银额饰", "red hair ribbon|红发带", "prayer beads on his wrist|腕上佛珠", "beauty mark under his eye|泪痣", "|无配饰"],
    expression: ["cold expressionless face|冷脸无表情", "faint distant smile|疏离浅笑", "gentle smile|温柔浅笑", "dangerous half smile|危险半笑", "serious frown|皱眉严肃", "half-closed eyes|半阖眼"],
    action: ["hand touching his own cheek|手抚脸侧", "holding a folding fan|执折扇", "wide sleeve raised to cover his mouth|广袖掩唇", "hand resting on his chest|手按胸口", "fingers holding a falling petal|指尖拈花瓣"],
    light: ["soft diffused light|柔光", "cold moonlight|冷月光", "candlelight|烛光", "god rays through mist|雾中丁达尔光", "dramatic side lighting|强侧光"],
    palette: ["desaturated ink tones with a touch of red|水墨低饱和点红", "cold silver tones|冷银调", "desaturated white and gold palette|白金低饱和", "desaturated black red gold palette|黑红金"]
  });

  /* add：在通用词库后追加；only：替换通用词库 */
  const STYLES = [
    { id: "ceo", name: "霸总高干・西装", base: MODERN,
      only: {
        hairColor: ["jet black|纯黑", "black|黑", "dark brown|深棕", "ash grey|烟灰"],
        hairStyle: ["slicked back hair with loose strands on forehead|背头留碎发", "side-parted hair|侧分", "messy layered hair with bangs covering his eyes|碎发遮眼", "short tousled hair|短乱发"],
        identity: ["cold handsome CEO in his early 30s|30出头冷面总裁", "powerful official's son in his 30s|30岁高干子弟", "elite lawyer in his 30s|30岁精英律师", "handsome surgeon in his early 30s|30出头外科医生"],
        outfit: ["black three-piece suit with a dark red tie|黑三件套+暗红领带", "white dress shirt with a loosened black tie|白衬衫松领带", "dark grey suit with white shirt, top buttons undone|深灰西装敞领", "black turtleneck under a long camel coat|黑高领+驼色大衣", "white shirt with rolled-up sleeves and black vest|白衬衫挽袖+黑马甲", "white doctor coat over a black shirt|白大褂+黑衬衫"],
        special: ["thin gold-rimmed glasses|金丝眼镜", "silver rimless glasses|无框眼镜", "silver tie clip and cufflinks|领带夹袖扣", "|无"],
        scene: ["executive office at night with floor-to-ceiling windows|夜晚落地窗办公室", "back seat of a luxury car at night|夜晚豪车后座", "dark wood study with a burning fireplace|壁炉书房", "penthouse living room overlooking the city|顶层公寓客厅", "private club lounge|私人会所", "luxury hotel suite|酒店套房"],
        objects: ["window blinds casting striped shadows|百叶窗条纹影", "leather chair|皮椅", "stacked documents|文件堆", "crystal decanter|水晶酒瓶", "city skyline lights|城市夜景灯", "rain drops on the window|窗上雨珠", "tall bookshelves|高书架", "marble table|大理石桌", "fountain pen|钢笔", "modern art painting|现代画"]
      },
      add: { action: ["tugging his tie|扯领带", "adjusting his glasses with one finger|单指推眼镜", "holding a glass of whisky|端威士忌", "unbuttoning his cuff|解袖扣", "rubbing his temple|揉太阳穴", "checking his wristwatch|看腕表"],
             palette: ["nearly monochrome black and white with faint warm skin tone|近黑白留肤色"] } },

    { id: "gamer", name: "电竞网恋・对抗路", base: MODERN,
      only: {
        identity: ["cocky pro gamer in his 20s|嚣张电竞选手", "online boyfriend, college student|网恋对象・大学生", "game streamer in his 20s|游戏主播", "nerdy computer science student|计算机系宅男"],
        outfit: ["black hoodie with white drawstrings over a plaid shirt|黑卫衣叠格子衬衫", "black and white track jacket|黑白运动外套", "oversized grey hoodie|宽大灰卫衣", "esports team jersey jacket|战队队服外套", "black graphic t-shirt|黑色印花T"],
        special: ["gaming headset around his neck|耳机挂脖", "holding a phone up to take a selfie|举手机自拍", "holding a game controller|拿手柄", "hood pulled up over his head|兜帽戴头上"],
        scene: ["dark bedroom gaming setup|暗房电竞桌", "esports arena backstage|电竞场后台", "cluttered dorm room|凌乱宿舍", "internet cafe at night|深夜网吧"],
        objects: ["glowing RGB mechanical keyboard|RGB机械键盘", "dual monitors|双屏", "graffiti poster on the wall|涂鸦海报", "anime figurines on a shelf|手办", "energy drink cans|能量饮料罐", "gaming chair|电竞椅", "LED strip lights|灯带", "snack bags|零食袋"]
      },
      add: { light: ["blue monitor light on his face|屏幕蓝光打脸", "neon purple ambient light|紫色氛围光"] } },

    { id: "campus", name: "校园学长・班长", base: MODERN,
      only: {
        identity: ["gentle class president, college student|温柔班长・大学生", "college senior in his early 20s|学长", "college basketball player|篮球队员", "quiet bookish college student|安静书卷气男生"],
        outfit: ["white shirt with a black knit cardigan|白衬衫+黑开衫", "white shirt under a beige knit vest|白衬衫+米色针织马甲", "navy basketball jersey|藏青球衣", "school blazer with a loosened tie|西装校服松领带", "white hoodie|白卫衣"],
        special: ["holding an open book|捧书", "spinning a basketball on one finger|指尖转球", "backpack on one shoulder|单肩背包", "towel around his neck|脖挂毛巾"],
        scene: ["school campus under green trees|树荫校园", "old library|老图书馆", "indoor basketball court|室内篮球场", "empty classroom at sunset|黄昏空教室", "school rooftop|学校天台"],
        objects: ["dappled sunlight through leaves|树影光斑", "tall bookshelves|高书架", "green desk lamp|绿罩台灯", "chalkboard full of writing|写满字的黑板", "basketball hoop and bleachers|篮筐看台", "scattered basketballs|散落篮球", "rows of school desks|课桌", "cherry blossom petals|樱花瓣"],
        light: ["golden hour sunlight|黄金时刻阳光", "bright natural light from windows|窗外自然光", "soft diffused light|柔光"],
        palette: ["bright natural light, soft clean colors|明亮清爽", "desaturated warm tones|低饱和暖调", "soft pastel tones|柔和粉彩"]
      } },

    { id: "badboy", name: "痞帅坏男人・皮衣夜景", base: MODERN,
      only: {
        identity: ["bad boy in his 20s|坏男人", "street racer in his 20s|飙车党", "bartender in his 20s|调酒师"],
        outfit: ["black leather jacket over a black tank top|黑皮衣+黑背心", "open black shirt|敞怀黑衬衫", "black turtleneck under a leather jacket|黑高领+皮衣", "denim jacket with a fur collar|毛领牛仔外套"],
        special: ["cigarette between his lips with smoke curling|叼烟烟雾缭绕", "cigarette between his fingers near his mouth|指间夹烟", "lighter flame near his face|打火机火光照脸", "tattoos on his neck|颈部纹身"],
        scene: ["crowded night market street|夜市街头", "back alley at night|深夜后巷", "dim cocktail bar|昏暗酒吧", "rooftop at night|夜晚天台", "convenience store at midnight|深夜便利店"],
        objects: ["red plastic stools|红塑料凳", "neon shop signs|霓虹招牌", "steam from food stalls|小吃摊热气", "graffiti walls|涂鸦墙", "wet asphalt reflections|湿地反光", "liquor bottles on backlit shelves|背光酒架", "scattered beer cans|啤酒罐", "flickering street lamp|闪烁路灯", "parked motorcycle|停着的摩托"]
      },
      add: { action: ["holding a beer bottle|拎啤酒瓶", "twirling car keys on his finger|转车钥匙"],
             light: ["warm neon bokeh|暖色霓虹虚化", "harsh neon light|刺眼霓虹光"], palette: ["gritty film tones|颗粒胶片感"] } },

    { id: "mafia", name: "黑帮老大・危险男人", base: MODERN,
      only: {
        identity: ["mafia boss in his 30s|黑帮老大", "dangerous man in his late 20s|危险男人", "hitman in his 30s|杀手", "casino owner in his 30s|赌场老板"],
        outfit: ["unbuttoned black silk shirt|敞开黑丝衬衫", "black suit with no tie|黑西装无领带", "dark floral print shirt|暗色花衬衫", "black trench coat|黑风衣", "white shirt with a shoulder holster|白衬衫+肩枪套"],
        special: ["full sleeve tattoos on his arms|满臂纹身", "dragon tattoo on his chest|胸口龙纹身", "tattoos on his neck and hands|颈部手部纹身", "cigarette in his mouth with smoke|叼烟", "cigar between his fingers|指夹雪茄", "pointing a handgun toward the camera|举枪对镜头", "blood splatter on his face|脸上溅血", "thick gold chain necklace|粗金链"],
        scene: ["run-down stairwell in a tropical city|热带城市破旧楼梯间", "private casino VIP room|赌场VIP室", "dim warehouse|昏暗仓库", "smoky mahjong parlor|烟雾麻将馆", "old mansion hall|老宅大厅"],
        objects: ["ceiling fan|吊扇", "dangling bare bulb|吊着的灯泡", "peeling posters|剥落海报", "stacks of cash on the table|成沓现金", "poker chips|筹码", "dust in light beams|光束灰尘", "rusted railings|生锈栏杆", "silhouettes of bodyguards in the background|保镖剪影"]
      },
      add: { action: ["loosening his collar|松领口", "sitting back on a leather sofa|靠坐皮沙发", "wiping blood off his knuckles|擦拳上血"],
             palette: ["desaturated monochrome tones|低饱和单色", "desaturated with crimson accent|低饱和点血红"] } },

    { id: "puppy", name: "反差小狗・粘人", base: MODERN,
      only: {
        hairColor: ["silver white|银白", "platinum blonde|铂金", "ash grey|烟灰", "light brown|浅棕", "black|黑"],
        identity: ["clingy puppy-like boyfriend in his 20s|粘人小狗男友", "younger boyfriend, college student|年下弟弟・大学生"],
        outfit: ["black oversized graphic t-shirt|黑色宽大印花T", "oversized white hoodie|宽大白卫衣", "oversized white shirt|宽大白衬衫", "cozy knit sweater|毛衣"],
        special: ["glasses sliding down his nose|眼镜滑到鼻尖", "small fang|小虎牙", "dog-collar-style black choker|狗狗项圈式颈链", "|无"],
        scene: ["messy bedroom|凌乱卧室", "cozy living room sofa|温馨沙发", "bed with rumpled white sheets|凌乱白床单"],
        objects: ["plushies on the bed|毛绒玩具", "string lights|串灯", "polaroid photos on the wall|拍立得墙", "game console|游戏机", "potted plant|绿植", "snack bags|零食袋", "curtains glowing with morning light|晨光窗帘"]
      },
      add: { expression: ["teasing tongue out|吐舌", "pouting|嘟嘴", "shy blush|害羞脸红", "puppy-eyed pleading look|狗狗眼"],
             action: ["hugging a pillow|抱枕头", "holding his glasses frame|捏眼镜框", "peeking through his fingers|指缝偷看"],
             light: ["warm morning light|暖晨光"], palette: ["desaturated soft tones|低饱和柔调"] } },

    { id: "cat", name: "猫系・兽耳", base: MODERN,
      only: {
        identity: ["cute handsome cat boy in his 20s|猫系男友", "lazy beast-eared young man in his 20s|慵懒兽耳青年"],
        outfit: ["white oversized hoodie with star prints|星星印花白卫衣", "black and white jacket|黑白外套", "loose knit sweater|宽松毛衣"],
        special: ["black cat ears|黑猫耳", "white cat ears|白猫耳", "fox ears and a fluffy tail|狐耳狐尾", "wolf ears|狼耳"],
        scene: ["cozy messy room|温馨乱房间", "window sill with afternoon sun|午后窗台", "bed full of cushions|满是靠垫的床"],
        objects: ["cat bed and yarn balls|猫窝毛线球", "plush toys|毛绒玩具", "stickers on a mini fridge|冰箱贴纸", "fairy lights|小灯串", "cat tower|猫爬架", "fish-shaped cushion|鱼形抱枕"]
      },
      add: { expression: ["small fang showing in a smile|笑露小尖牙", "pouting|嘟嘴"],
             action: ["paw-like hand pose near his face|猫爪手势", "hugging a cat plush|抱猫玩偶"] } },

    { id: "decadent", name: "颓废厌世・碎发遮眼", base: MODERN,
      only: {
        identity: ["melancholic young man in his 20s|厌世青年", "struggling painter in his 20s|落魄画家", "insomniac writer in his 20s|失眠作家"],
        outfit: ["oversized brown coat with a scarf|宽大棕大衣+围巾", "wrinkled white shirt|皱白衬衫", "black knit sweater|黑毛衣", "loose grey cardigan|宽松灰开衫"],
        special: ["long messy hair covering half his face|长碎发遮半脸", "hand covering half his face|手遮半张脸", "unlit cigarette between his fingers|夹着没点的烟", "wind blowing his hair|风吹乱发"],
        scene: ["rocky grey seaside|灰色海边礁石", "rainy window seat|雨天窗边", "messy art studio|凌乱画室", "empty train platform|空站台"],
        objects: ["crashing waves|海浪", "distant lighthouse|远处灯塔", "seagulls in overcast sky|阴天海鸥", "rain streaks on glass|玻璃雨痕", "paint-stained canvases|颜料画布", "crumpled paper on the floor|揉皱纸团", "old film camera|胶片相机", "withered flowers in a vase|枯花"]
      },
      add: { expression: ["tired blank stare|空洞倦怠", "red-rimmed teary eyes|泛红泪眼"], palette: ["desaturated brown and grey palette|棕灰低饱和"] } },

    { id: "yandere", name: "病娇", base: MODERN,
      only: {
        identity: ["obsessive yandere man in his 20s|病娇男人"],
        outfit: ["white shirt with a loose black ribbon|白衬衫松黑缎带", "black high-collar coat|黑高领大衣", "white shirt with bandaged arms|白衬衫+手臂绷带"],
        special: ["holding a red rose|拿红玫瑰", "dangling silver handcuffs from his finger|指挂银手铐", "bandages around his neck|颈部绷带", "red string wrapped around his fingers|指缠红线", "smear of blood on his lip|唇边血迹"],
        scene: ["dim gothic room|昏暗哥特房间", "room covered with polaroid photos of the same person|满墙同一人照片的房间", "abandoned church|废弃教堂"],
        objects: ["dozens of melting candles|大量融化蜡烛", "wilted roses on the floor|满地枯玫瑰", "antique gilded mirror|古董金框镜", "heavy velvet curtains|丝绒窗帘", "hanging chains|悬挂锁链", "stained glass window|彩绘玻璃", "empty birdcage|空鸟笼"],
        light: ["candlelight|烛光", "dim red light|昏暗红光", "cold moonlight through a window|窗外冷月光"],
        palette: ["desaturated palette with crimson accent|低饱和点血红", "nearly monochrome with red accent|近黑白点红"]
      },
      add: { eyes: ["pale pink eyes|浅粉眸", "crimson eyes|血红眸", "empty dark eyes with tiny pupils|空洞小瞳"],
             expression: ["obsessive gentle smile|偏执温柔笑", "flushed eyelids and an unsettling smile|眼周潮红诡笑"] } },

    { id: "band", name: "乐队主唱・韩系", base: MODERN,
      only: {
        identity: ["band vocalist in his 20s|乐队主唱", "K-pop idol in his 20s|韩系爱豆", "guitarist in his 20s|吉他手"],
        outfit: ["white striped shirt with a black embroidered vest|白条纹衬衫+黑绣马甲", "sheer black shirt|黑色透视衬衫", "ripped band t-shirt with leather jacket|破洞乐队T+皮衣", "stage costume with silver chains|带银链舞台装"],
        special: ["holding an electric guitar|抱电吉他", "singing at a vintage microphone|对复古麦克风唱", "in-ear monitor in one ear|单耳返", "sweat on his face under stage lights|舞台灯下的汗"],
        scene: ["band rehearsal room|乐队排练室", "small live house stage|小型Livehouse舞台", "backstage corridor|后台走廊", "stage with red velvet curtain|红丝绒幕舞台"],
        objects: ["amplifiers|音箱", "drum kit|架子鼓", "band posters on the walls|乐队海报", "tangled cables|缠绕的线", "spotlight beams|聚光光柱", "falling confetti|飘落彩纸", "set list taped to the floor|地上歌单"]
      },
      add: { light: ["single spotlight from above|顶光聚光灯", "colorful stage lights|彩色舞台灯"] } },

    { id: "star", name: "娱乐圈影帝", base: MODERN,
      only: {
        identity: ["famous movie star in his late 20s|顶流影帝", "popular actor in his 20s|当红演员"],
        outfit: ["open white shirt|敞怀白衬衫", "black velvet suit|黑丝绒西装", "silk robe|丝绸睡袍", "tuxedo with a loosened bow tie|燕尾服松领结"],
        special: ["holding a script|拿剧本", "cigarette in his mouth|叼烟", "lazy confident smirk|慵懒自信笑", "|无"],
        scene: ["backstage dressing room|后台化妆间", "red carpet with camera flashes|红毯闪光灯", "film set at night|夜戏片场", "hotel balcony at night|酒店阳台"],
        objects: ["vanity mirror ringed with bulbs|灯泡化妆镜", "makeup brushes|化妆刷", "bouquets of flowers|花束", "costume rack|服装架", "award trophy|奖杯", "camera flashes|闪光灯", "film clapperboard|场记板"]
      },
      add: { light: ["warm golden lighting|暖金光"] } },

    { id: "cyber", name: "赛博朋克・义体", base: MODERN,
      only: {
        hairColor: ["black with neon blue streaks|黑发挑染霓虹蓝", "silver white|银白", "jet black|纯黑", "white undercut with black|黑白撞色", "neon pink tips on black|黑发粉尖"],
        identity: ["cyberpunk mercenary in his 20s|赛博雇佣兵", "hacker in his 20s|黑客", "android with a human face|仿生人"],
        outfit: ["black techwear jacket with reflective straps|黑机能外套反光带", "transparent PVC raincoat|透明雨衣", "high-collar tactical coat|高领战术风衣"],
        special: ["glowing cybernetic eye|发光义眼", "mechanical arm with exposed circuits|机械义肢露线路", "barcode tattoo on his neck|颈部条形码纹身", "LED mask around his neck|LED面罩挂颈", "holographic interface in his hand|手持全息界面"],
        scene: ["crowded futuristic city street at night|未来都市夜街", "neon rooftop in the rain|雨中霓虹天台", "underground cyber bar|地下赛博酒吧"],
        objects: ["laser beams crossing the air|激光束", "holographic billboards|全息广告牌", "glowing kanji neon signs|汉字霓虹", "floating light particles|光粒子", "flying cars|飞车", "rain streaks|雨丝", "cables hanging overhead|头顶电缆"],
        light: ["cyan and magenta neon lighting|青紫霓虹光", "harsh neon rim light|霓虹轮廓光"],
        palette: ["cyberpunk neon palette with chromatic aberration|赛博霓虹色差", "desaturated with neon accents|低饱和点霓虹"]
      } },

    { id: "xianxia", name: "古风修仙・师尊", base: ANCIENT,
      only: {
        identity: ["ethereal immortal cultivator, a man appearing in his late 20s|仙门师尊", "cold sword immortal, a man appearing in his late 20s|冷面剑仙", "fox demon in human form, a man appearing in his 20s|狐妖化形", "young sect master in his 20s|少宗主"],
        outfit: ["white and black layered hanfu with silver embroidery|黑白银绣汉服", "layered white hanfu|层叠白衣", "pale blue cultivator robe|浅蓝道袍", "black robe with red inner lining|黑袍红里"],
        special: ["holding a jian sword with a glowing blade|持发光长剑", "jian sword held horizontally across his chest|横剑于胸", "floating talismans around him|周身符咒漂浮", "fox ears and nine tails|狐耳九尾", "glowing spirit butterflies around him|灵蝶环绕"],
        scene: ["misty mountain peak|云雾山巅", "waterfall cliff|瀑布崖边", "ancient pavilion by a lake|湖边古亭", "peach blossom forest|桃林", "bamboo forest|竹林"],
        objects: ["red maple leaves falling|红枫飘落", "hanging bells|悬铃", "pine trees|松树", "drifting clouds|流云", "falling petals|落花", "mossy rocks|青苔石", "flying cranes|仙鹤", "incense smoke|香烟袅袅"]
      } },

    { id: "emperor", name: "古风帝王・将军", base: ANCIENT,
      only: {
        identity: ["stern young emperor in his late 20s|年轻帝王", "battle-worn general in his 30s|沙场将军", "cunning prince in his 20s|腹黑皇子", "imperial tutor in his 30s|帝师"],
        outfit: ["black and gold dragon robe|黑金龙袍", "dark armor with a red cape|暗甲红披风", "silver armor with a white fur collar|银甲白毛领", "crimson official robe|朱红官袍"],
        special: ["hand resting on a sword hilt|手按剑柄", "holding a long spear|持长枪", "blood on his armor|甲上血迹", "holding a jade seal|握玉玺"],
        scene: ["grand palace hall|金殿", "battlefield at dusk|黄昏战场", "snowy city wall|雪中城楼", "palace corridor with red pillars|红柱长廊"],
        objects: ["golden dragon throne|金龙椅", "red lacquered pillars|朱漆柱", "hanging silk banners|丝绸帷幔", "bronze incense burner with smoke|铜香炉", "war flags|战旗", "falling snow|飘雪", "embers in the air|飞舞火星", "palace lanterns|宫灯"]
      } },

    { id: "demon", name: "古风魔尊・反派", base: ANCIENT,
      only: {
        identity: ["demon lord, a man appearing in his late 20s|魔尊", "fallen immortal, a man appearing in his late 20s|堕仙", "ghost king, a man appearing in his late 20s|鬼王"],
        outfit: ["black robe with crimson embroidery|黑袍绛红绣", "tattered dark red robe|残破暗红袍", "black and gold layered robe|黑金层袍"],
        special: ["dark demonic mark on his forehead|额间魔纹", "black mist swirling around him|周身黑雾", "red spider lilies around him|彼岸花环绕", "holding a bone flute|执骨笛", "blood on his lips|唇边血"],
        scene: ["crimson moon over a ruined palace|血月废殿", "underworld river|冥河", "burning temple|焚烧的庙宇"],
        objects: ["red spider lilies|彼岸花", "floating ghost lanterns|鬼火灯笼", "broken stone pillars|断石柱", "crows|乌鸦", "hanging chains|锁链", "crimson moon|血月"],
        palette: ["desaturated black red gold palette|黑红金", "nearly monochrome with crimson accent|近黑白点血红"]
      },
      add: { eyes: ["crimson eyes|血红眸"], hairColor: ["black with crimson streaks|黑发挑红"] } }
  ];

  const $ = id => document.getElementById(id);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const split = s => { const i = s.indexOf("|"); return { en: s.slice(0, i), zh: s.slice(i + 1) }; };
  function pool(st, key) {
    if (st.only && st.only[key]) return st.only[key].concat((st.add && st.add[key]) || []);
    return (st.base[key] || []).concat((st.add && st.add[key]) || []);
  }
  function roll(st, key, n) {
    const p = pool(st, key).slice();
    if (!p.length) return [];
    const out = [];
    while (out.length < n && p.length) out.push(p.splice(Math.floor(Math.random() * p.length), 1)[0]);
    return out;
  }

  let cur = null, sel = {}, locks = {}, model = "niji7";

  function build() {
    const g = k => (sel[k] || []).map(s => split(s).en).filter(Boolean);
    const one = k => g(k)[0] || "";
    const hair = [one("hairColor"), one("hairStyle")].filter(Boolean).join(" ");
    const parts = [
      PRE,
      one("framing") + " of " + (/^[aeiou]/i.test(one("identity")) ? "an " : "a ") + one("identity"),
      one("angle"), hair, one("eyes"), one("accessory"), one("outfit"), one("special"),
      one("expression"), one("gaze"), one("action"),
      one("scene"), g("objects").join(", "),
      MODEL[model].words, "highly detailed background",
      one("light"), one("palette"), "film grain", MALE
    ].filter(Boolean);
    return parts.join(", ") + " " + MODEL[model].params + " " + NO;
  }

  function render() {
    $("gen-out").textContent = cur ? build() : "先在上面选一个风格，再点「随机生成」。";
    const rows = $("gen-rows");
    rows.innerHTML = "";
    if (!cur) return;
    CATS.forEach(([k, label]) => {
      if (!pool(cur, k).length) return;
      const tr = document.createElement("tr");
      const zh = (sel[k] || []).map(s => split(s).zh).join("、");
      const en = (sel[k] || []).map(s => split(s).en).filter(Boolean).join(", ");
      tr.innerHTML = `<td>${label}${k === "special" ? ' <span class="gen-only">专属</span>' : ""}</td><td><b>${zh}</b><br><small>${en || "（不加）"}</small></td>` +
        `<td class="gen-ctl"><button data-k="${k}" class="gen-one" title="只换这一项">🎲</button>` +
        `<label title="锁定后整体随机不会换掉它"><input type="checkbox" data-k="${k}" ${locks[k] ? "checked" : ""}>锁</label></td>`;
      rows.appendChild(tr);
    });
    rows.querySelectorAll(".gen-one").forEach(b => b.onclick = () => { const k = b.dataset.k; sel[k] = roll(cur, k, CATS.find(c => c[0] === k)[2]); render(); });
    rows.querySelectorAll("input[type=checkbox]").forEach(c => c.onchange = () => { locks[c.dataset.k] = c.checked; });
  }

  function rollAll() {
    if (!cur) return;
    CATS.forEach(([k, , n]) => { if (!locks[k] || !sel[k]) sel[k] = roll(cur, k, n); });
    render();
  }

  function choose(st) {
    cur = st; sel = {}; locks = {};
    document.querySelectorAll("#gen-styles button").forEach(b => b.classList.toggle("on", b.dataset.id === (st && st.id)));
    rollAll();
  }

  function init() {
    const box = $("gen-styles");
    if (!box) return;
    STYLES.forEach(st => {
      const b = document.createElement("button");
      b.textContent = st.name; b.dataset.id = st.id;
      b.onclick = () => choose(st);
      box.appendChild(b);
    });
    const r = document.createElement("button");
    r.textContent = "🎲 随机风格"; r.dataset.id = "_rand";
    r.onclick = () => choose(pick(STYLES));
    box.appendChild(r);
    $("gen-go").onclick = () => { if (!cur) choose(pick(STYLES)); else rollAll(); };
    document.querySelectorAll("input[name=gen-model]").forEach(i => i.onchange = () => { model = i.value; render(); });
    render();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
