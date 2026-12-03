export const ingredients = {
  choySum: '菜心', spinach: '菠菜', waterSpinach: '空心菜', celery: '芹菜', cauliflower: '花菜',
  vermicelli: '干粉丝', napa: '娃娃菜', sesamePaste: '芝麻酱', celtuce: '莴笋', ume: '话梅',
  zucchini: '西葫芦', onion: '洋葱', mushroom: '鲜杂菇', belly: '猪五花肉', cookingWine: '料酒',
  darkSoy: '老抽', rockSugar: '冰糖', driedChili: '干辣椒', leek: '青蒜', daikon: '白萝卜',
  brisket: '牛腩', blackPepper: '黑胡椒', cilantro: '香菜', stock: '高汤', stickyBeanPaste: '柱候酱',
  duck: '鸭肉块', beer: '啤酒', tofuSheet: '香干', snowPea: '荷兰豆', sausage: '广式腊肠',
  shank: '牛腱', starAnise: '八角', chiliOil: '辣椒油', butter: '无盐黄油', mandarinFish: '鳜鱼',
  bream: '鳊鱼', clam: '蛏子肉', carp: '鲤鱼', tangerinePeel: '陈皮', lamb: '羊肉',
  tremella: '干银耳', lotusSeed: '干莲子', salmon: '三文鱼', gochujang: '韩式辣酱',
  wheatNoodles: '鲜面条', ham: '火腿', bean: '四季豆', flour: '小麦面粉',
  tartShell: '冷冻蛋挞皮', cream: '淡奶油', milk: '牛奶', taro: '芋头',
  boiledYolk: '熟蛋黄', powderSugar: '糖粉', lowGlutenFlour: '低筋面粉', cucumberPickle: '酸黄瓜',
  sesameOil: '香油', sesame: '白芝麻', chiliPowder: '辣椒粉', milletChili: '小米椒',
};

// Each section starts with the recipe ID, category, time range, difficulty and cookware.
// The next line holds two-serving quantities. Each step lists the ingredients used in it.
const cardText = `
blanched-choy-sum|白灼|10|14|1|汤锅|菜心梗脆，蒜香汁清爽
choySum=350 garlic=8 oil=8 soy=12 water=1200
洗菜切蒜|不开火|4 分钟|choySum garlic|菜心逐根冲洗，切掉老根，粗梗纵切一刀。蒜切末。
焯菜心|大火|1–2 分钟|choySum water|水滚后先浸菜梗约半分钟，再把叶子放下去。菜梗能扎透、叶子亮绿时捞出沥干。
淋料汁|中小火|1 分钟|garlic oil soy|少量油炒香蒜末，加生抽烧到冒泡，趁热浇在菜心上。

spinach-eggs|快手炒菜|10|15|1|炒锅|菠菜先焯，鸡蛋炒嫩后再合锅
spinach=250 egg=150 oil=14 salt=2 water=1000
洗菠菜打蛋|不开火|5 分钟|spinach egg salt|菠菜洗净切段，鸡蛋打散，拌入一半盐。
焯菠菜|大火|30–45 秒|spinach water|菠菜下滚水，叶子变软立刻捞出，沥去多余水分。
炒鸡蛋和菠菜|中火|2 分钟|oil egg spinach salt|先炒鸡蛋到刚凝固，盛出。锅里下菠菜翻两下，再倒回鸡蛋，加余下的盐炒匀。

garlic-water-spinach|快手炒菜|8|12|1|炒锅|先下梗再下叶，保留空心菜的脆感
waterSpinach=350 garlic=12 oil=12 salt=2
分梗和叶|不开火|4 分钟|waterSpinach garlic|空心菜洗好沥干，摘去硬老梗，余下切段。梗叶分开放，蒜切末。
快炒菜梗|中大火|40 秒|waterSpinach garlic oil|热锅倒油，下半份蒜末炒到出香，放菜梗翻炒。
下叶调味|大火|约 1 分钟|waterSpinach garlic salt|下菜叶迅速翻炒，叶子塌下来就放余下蒜末和盐，趁脆盛出。

garlic-celery|快手炒菜|10|14|1|炒锅|斜切芹菜快炒，清脆蒜香
celery=300 garlic=10 oil=10 salt=2
处理芹菜|不开火|5 分钟|celery garlic|去掉硬老茎，粗茎剥老筋后斜切薄片。蒜切片。
炒香蒜片|中火|15 秒|garlic oil|温油下蒜片，翻到出香，别炒焦。
炒至断生|中大火|2–3 分钟|celery salt|下芹菜翻炒至颜色亮绿，尝一块没有生味后加盐炒匀。

smashed-peppers|快手炒菜|14|19|2|平底锅|把青椒煎出虎皮，再浇酸甜酱汁
pepper=300 garlic=10 oil=12 soy=15 vinegar=12 sugar=5 water=30
切椒调汁|不开火|5 分钟|pepper garlic soy vinegar sugar water|青椒去蒂去籽，擦干切长段。生抽、醋、糖和清水混合，蒜切末。
煎出虎皮|中火|5–7 分钟|oil pepper|椒皮朝下排进平底锅，用锅铲轻压，煎出褐斑后翻面，把椒身煎软。
挂汁盛出|中火|约 1 分钟|garlic soy vinegar sugar water|下蒜末炒香，倒入料汁翻匀，煮到料汁能裹住青椒就盛出。

hotpot-cauliflower|快手炒菜|16|23|2|炒锅|花菜略带焦边，加蒜和豆瓣炒香
cauliflower=400 belly=80 beanPaste=12 garlic=8 oil=8 soy=8 water=1000
切菜切肉|不开火|6 分钟|cauliflower belly garlic|花菜切成小朵洗净，五花肉切薄，蒜切片。
焯花菜并煸肉|大火转中火|4–5 分钟|cauliflower water belly oil|花菜下滚水煮 45 秒捞出沥干。炒锅中火煸五花肉至熟并出油，油不够再补。
干炒入味|中大火|3–4 分钟|cauliflower garlic beanPaste soy|底油炒蒜片和豆瓣，倒回花菜与肉片，加生抽翻炒到花梗脆嫩、锅底没有积水。

three-earth-delights|快手炒菜|25|35|3|平底锅|土豆、茄子和青椒裹上咸鲜薄芡
potato=220 eggplant=260 pepper=100 oil=35 garlic=10 starch=5 soy=18 sugar=4 water=70
切块调汁|不开火|8 分钟|potato eggplant pepper garlic starch soy sugar water|土豆切薄滚刀块，茄子和青椒切块。蒜切末。生抽、糖、淀粉和水调匀。
煎软土豆和茄子|中火|10–13 分钟|potato eggplant oil|土豆先煎到金黄、筷子能扎透，盛出。再补油煎茄子，到果肉软下来。
快炒勾芡|中大火|2 分钟|pepper garlic starch soy sugar water|下蒜末和青椒炒约半分钟，放回土豆茄子。料汁再次搅匀后倒入，成透明薄芡即可。

quick-lotus|快手炒菜|10|15|1|炒锅|莲藕切丁，快火炒到脆生
lotus=350 pepper=80 garlic=8 oil=10 vinegar=8 salt=2 water=1000
切好藕丁|不开火|5 分钟|lotus pepper garlic|莲藕去皮切约一厘米小丁，青椒切丁，蒜切末。
焯掉表面淀粉|大火|1 分钟|lotus water|藕丁下沸水焯后捞出，沥干水分。
快炒调味|中大火|2 分钟|lotus pepper garlic oil vinegar salt|蒜末下油锅炒香，倒入藕丁和青椒炒熟，出锅前沿锅边淋醋并加盐。

sugar-tomatoes|凉菜|8|18|1|碗|成熟番茄切片后拌白糖
 tomato=400 sugar=18
洗净番茄|不开火|2 分钟|tomato|洗净擦干，切掉蒂部硬芯。
切片撒糖|不开火|3 分钟|tomato sugar|切成约半厘米厚的片，依次摆进盘里，均匀撒糖。
等番茄出汁|不开火|5–10 分钟|tomato|稍等片刻，番茄出汁后就能吃。喜欢冰凉口感可冷藏片刻。

cabbage-egg-vermicelli|快手炒菜|18|25|2|炒锅|鸡蛋、包菜和粉丝炒在一起
cabbage=250 egg=100 vermicelli=65 garlic=8 oil=14 soy=16 water=450
泡粉丝切菜|不开火|8–12 分钟|vermicelli water cabbage garlic egg|按包装用温水把粉丝泡软，剪成短段，包菜切丝、蒜切末、蛋打散。
炒蛋和包菜|中火转中大火|3 分钟|egg cabbage garlic oil|热油把蛋炒到凝固后盛出。补少量油炒香蒜末，下包菜炒软。
合炒粉丝|中火|2–3 分钟|vermicelli egg soy|加粉丝、生抽和鸡蛋，沿锅边加一点泡粉丝剩下的清水，炒到粉丝通体软熟。

soup-napa|煲汤|16|22|1|汤锅|娃娃菜吸足热汤，叶软梗嫩
napa=400 egg=100 stock=450 garlic=8 oil=8 salt=1
处理菜叶|不开火|5 分钟|napa egg garlic|娃娃菜洗净，较大菜叶沿根切开。鸡蛋打散，蒜切片。
炒蛋起汤|中火转大火|3 分钟|egg garlic oil stock|油热后炒熟鸡蛋，放蒜片炒香，倒高汤烧开。
煮软白菜|中火|5–7 分钟|napa stock salt|娃娃菜顺着汤汁放下，煮到菜梗半透明，用盐调味。

sesame-napa|凉菜|10|14|1|碗|嫩白菜拌芝麻酱，甜酸平衡
napa=300 sesamePaste=30 vinegar=14 soy=6 sugar=8 water=24
擦干白菜叶|不开火|4 分钟|napa|取嫩叶洗好，甩净水，撕成入口大小。
调芝麻酱|不开火|2 分钟|sesamePaste vinegar soy sugar water|芝麻酱先加醋、酱油和糖搅开，清水分两次加，到酱能顺着勺子流下。
临上桌拌匀|不开火|1 分钟|napa sesamePaste|把酱淋在白菜上轻轻翻拌，拌好即可上桌。

cold-celtuce|凉菜|10|15|1|碗|细切莴笋拌酸香汁
celtuce=350 garlic=8 vinegar=16 sesameOil=6 salt=3 sugar=3
切莴笋丝|不开火|5 分钟|celtuce garlic|莴笋去皮和外层硬纤维，切细丝。蒜捣碎。
盐渍沥水|不开火|5 分钟|celtuce salt|拌盐稍放，让莴笋出水，将水倒掉。
拌匀上桌|不开火|1 分钟|garlic vinegar sesameOil sugar|加入蒜、醋、香油和糖，尝味拌匀。

sugar-peas|凉菜|20|30|1|汤锅|话梅咸甜，毛豆熟透再浸味
edamame=250 ume=24 sugar=6 salt=2 water=650
备好豆仁|不开火|3 分钟|edamame ume|毛豆仁洗净，话梅快速冲掉表面浮灰。
加话梅煮豆|大火转中小火|10–15 分钟|edamame ume sugar salt water|清水下话梅、盐、糖，煮开后放毛豆，煮到内部软熟、没有生豆味。
浸味后盛出|关火|5–10 分钟|ume edamame|关火让毛豆在煮汁里浸一会儿，用漏勺盛出，稍凉再吃。

zucchini-eggs|快手炒菜|12|17|1|炒锅|西葫芦切薄片，与嫩滑鸡蛋合炒
zucchini=320 egg=150 oil=14 garlic=6 salt=2
切片打蛋|不开火|5 分钟|zucchini egg garlic|西葫芦切半圆薄片，蒜切末，鸡蛋打散。
先炒鸡蛋|中火|1–2 分钟|egg oil|热油下蛋，推划到凝固后盛出。
炒软西葫芦|中大火|3 分钟|zucchini garlic egg salt|下蒜和西葫芦翻炒到切面略透明，倒回鸡蛋，加盐炒匀。

onion-eggs|快手炒菜|12|16|1|炒锅|洋葱炒出清甜，再拌鸡蛋
onion=260 egg=150 oil=15 salt=2 soy=6
切洋葱打蛋|不开火|5 分钟|onion egg|洋葱纵切成短条，鸡蛋打匀。
炒成蛋块|中火|1–2 分钟|egg oil|用约一半油炒蛋，凝固成大块后盛出。
洋葱出香再合炒|中大火|3–4 分钟|onion egg oil salt soy|补油炒洋葱到边缘透明，放回鸡蛋，淋生抽并加盐炒匀。

roasted-garlic-eggplant|快手炒菜|24|33|2|烤箱|整根烤软后铺蒜蓉，再烤出香气
 eggplant=400 garlic=25 oil=14 soy=12 sugar=4 scallion=8
准备茄子|不开火|5 分钟|eggplant oil garlic|茄子洗净擦干，表面刷一层薄油。蒜切末。
烤软茄子|烤箱 200°C|16–22 分钟|eggplant|预热后烤至茄皮皱软，筷子能扎透，取出从中间剖开至皮不断。
铺蒜蓉复烤|烤箱 190°C|5–7 分钟|garlic oil soy sugar scallion|蒜末拌余下的油、生抽和糖，铺在茄肉上，烤到滋滋冒泡后撒葱。

braised-wintermelon|焖炖|18|25|1|炒锅|厚冬瓜片焖到半透明，酱汁咸鲜
wintermelon=500 garlic=8 oil=12 soy=16 darkSoy=4 sugar=4 water=120
切冬瓜|不开火|5 分钟|wintermelon garlic|冬瓜去皮去瓤，切约一厘米厚的块，蒜切末。
煎香表面|中火|3 分钟|wintermelon garlic oil|热油煸冬瓜，翻到边缘略透明，下蒜末煸出香气。
焖软并收汁|中小火转中火|9–12 分钟|wintermelon soy darkSoy sugar water|加调味料和水，盖锅焖。筷子能顺利插入后开盖稍收汁。

oyster-mushrooms|快手炒菜|14|20|1|炒锅|三种鲜菇翻炒，蚝油汁裹得住
mushroom=320 pepper=70 oyster=18 oil=10 garlic=8 starch=4 water=55
处理鲜菇|不开火|5 分钟|mushroom pepper garlic starch water|用香菇、白玉菇、蟹味菇等常见食用菌，切去根部并切匀。青椒蒜切好，淀粉加水搅散。
炒熟鲜菇|中大火|5–7 分钟|mushroom pepper garlic oil|蒜末炒香，分批下菌菇翻炒，等菌菇出水又收干后加青椒，继续炒到菌菇熟透。
蚝油挂芡|中火|1 分钟|oyster starch water|加入蚝油翻匀，重新搅拌水淀粉后淋入，煮出薄芡即可。

tomato-tofu-soup|煲汤|18|24|1|汤锅|番茄炒出汁，嫩豆腐轻轻煮入味
 tomato=320 tofu=300 scallion=10 oil=8 salt=2 water=650 starch=6
切番茄和豆腐|不开火|5 分钟|tomato tofu scallion starch water|番茄切小块，豆腐切小丁。用少量清水化开淀粉。
炒出番茄汁|中火|4 分钟|tomato oil|锅里热油下番茄，用铲背压几下，炒到锅底有番茄汁。
煮豆腐勾薄芡|大火转中小火|6–8 分钟|tofu water salt starch scallion|加剩余清水烧开，放豆腐微沸几分钟。搅入水淀粉煮到汤稍浓，加盐和葱。
`;
export { cardText };
