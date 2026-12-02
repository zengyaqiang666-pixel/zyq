"""Draw the local cooking instructions. Requires Pillow. Run from the project root."""
import json
import random
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

WIDTH, HEIGHT = 720, 432
FILL = {
    'ribs': '#b87a63', 'carrot': '#ee8e37', 'luffa': '#a1ba62',
    'egg': '#f2c151', 'tomato': '#de644d', 'potato': '#dcc48a',
    'cucumber': '#74a158', 'tofu': '#f6e6bf', 'greens': '#638a51',
    'corn': '#f5ca55', 'chicken': '#d3a07e', 'broccoli': '#568451',
    'dumpling': '#f4e4c8', 'tangyuan': '#fff0d8', 'zongzi': '#7d8356',
    'fish': '#a7b6ab', 'ginger': '#ebbc6c', 'lotus': '#e4bd92',
    'edamame': '#9ab55d', 'rice': '#f6ecd0', 'salt': '#fff2de',
    'garlic': '#f4ead2', 'cabbage': '#86a96c', 'lettuce': '#91b879',
    'oyster': '#8e6755', 'scallion': '#7caa68', 'thigh': '#c99579',
    'wing': '#c1886b', 'cola': '#573d31', 'peanut': '#c6934d',
    'pepper': '#7fa75e', 'shiitake': '#765540', 'pork': '#d49b86',
    'eggplant': '#785a86', 'porkMince': '#c47f70', 'beanPaste': '#9e4939',
    'shrimp': '#df927d', 'beef': '#a75e55', 'laver': '#3f5b50',
    'wintermelon': '#b3c99b', 'kelp': '#526f56', 'cookedRice': '#f6ecd0',
    'noodle': '#e5c98a', 'redBean': '#87473e', 'sugar': '#fff7e8',
    'starch': '#eadfc4',
}
PALETTES = ['#e8dcc4', '#e4d6bf', '#d8dfca', '#e6d7cf', '#e3d9cb', '#d9e1d2']
SCENES = {'prep', 'blanch', 'simmer', 'wok', 'egg', 'steam', 'serve', 'mix'}
AMBIENTS = {'prep': '#9e7054', 'blanch': '#779490', 'simmer': '#a4754e', 'wok': '#736a59',
            'egg': '#736a59', 'steam': '#8d825c', 'serve': '#947e6c', 'mix': '#819375'}

def ellipse(draw, x, y, rx, ry, color, outline=None, width=1):
    draw.ellipse((x-rx, y-ry, x+rx, y+ry), fill=color, outline=outline, width=width)


def polygon(draw, x, y, r, points, color):
    draw.polygon([(x + dx*r, y + dy*r) for dx,dy in points], fill=color)


def piece(draw, food, x, y, r, rng):
    color = FILL[food]
    if food in {'carrot','tofu','potato','chicken','ribs','luffa','tomato'}:
        if food == 'tomato':
            draw.pieslice((x-r,y-r,x+r,y+r), 330, 180, fill=color)
            draw.arc((x-r*.72,y-r*.72,x+r*.72,y+r*.72), 355, 149, fill='#f49874', width=3)
            for dx,dy in [(-.4,.25),(-.13,.43),(.35,.37)]:
                ellipse(draw,x+dx*r,y+dy*r,2,1,'#ffca87')
            return
        polygon(draw,x,y,r,[(-.90,-.31),(-.49,-.82),(.47,-.85),(.88,-.35),(.78,.49),(.28,.74),(-.63,.59)],color)
        polygon(draw,x,y,r,[(-.9,-.31),(-.49,-.82),(.47,-.85),(.88,-.35),(.42,.04),(-.44,.14)],
                {'carrot':'#f7ac53','tofu':'#fff2d7','ribs':'#d59372','chicken':'#ebbf9b','luffa':'#cbd480','potato':'#ead7a9'}[food])
        if food == 'ribs': ellipse(draw,x-r*.40,y-r*.29,r*.22,r*.24,'#efc9a0')
        if food == 'luffa': ellipse(draw,x+r*.10,y-r*.15,r*.22,r*.11,'#e8e7a5')
    elif food in {'broccoli','greens'}:
        draw.line((x,y+r*.78,x+r*.07,y-r*.55),fill='#90aa62',width=max(4,int(r*.25)))
        for dx,dy in [(-.52,-.34),(-.32,-.61),(.10,-.65),(.55,-.40),(.24,-.12)]:
            ellipse(draw,x+r*dx,y+r*dy,r*.36,r*.31,color)
        ellipse(draw,x-r*.24,y-r*.64,r*.16,r*.10,'#82a365')
    elif food == 'fish':
        ellipse(draw,x,y,r*1.52,r*.65,color)
        polygon(draw,x,y,r,[(-1.28,0),(-2,-.59),(-1.8,0),(-2,.53)],'#788f82')
        ellipse(draw,x+r*.98,y-r*.16,r*.09,r*.09,'#3e5148')
        for i in range(3):
            left=x+(i-1)*r*.46
            draw.line((left-r*.17,y-r*.31,left+r*.02,y+r*.20),fill='#77897a',width=3)
    elif food == 'shrimp':
        draw.arc((x-r,y-r,x+r,y+r),-25,247,fill=color,width=max(3,int(r*.55)))
        for angle in (21,67,113,159,205):
            draw.arc((x-r,y-r,x+r,y+r),angle,angle+11,fill='#f6c3a5',width=max(2,int(r*.48)))
    elif food in {'cabbage','lettuce','pepper','laver','kelp'}:
        polygon(draw,x,y,r,[(-1,.2),(-.86,-.44),(-.41,-.71),(.03,-.52),(.56,-.74),
                            (.89,-.23),(.74,.18),(.93,.44),(.39,.69),(-.48,.49)],color)
        draw.line((x-r*.74,y+r*.29,x+r*.59,y-r*.28),fill='#adc189' if food in {'cabbage','lettuce','pepper'} else '#758969',width=2)
    elif food == 'noodle':
        for offset in (-.42,-.16,.11,.38):
            draw.arc((x-r,y-r+offset*r,x+r,y+r+offset*r),15,224,fill=color,width=3)
    elif food in {'wing','thigh','pork','beef','eggplant','wintermelon'}:
        polygon(draw,x,y,r,[(-1,-.17),(-.61,-.71),(.28,-.76),(.92,-.39),(.78,.35),(.29,.61),(-.54,.53)],color)
        draw.line((x-.66*r,y-.2*r,x+.48*r,y-.35*r),
                  fill={'wing':'#e6aa7d','thigh':'#e3b391','pork':'#e9ba9e','beef':'#cc8d70',
                        'eggplant':'#c4a481','wintermelon':'#e0e8c3'}[food],width=3)
    elif food in {'dumpling','zongzi','egg'}:
        if food == 'zongzi':
            polygon(draw,x,y,r,[(-1,.50),(-.23,-.81),(.79,.13),(.44,.76)],color)
            draw.line((x-r*.23,y-r*.81,x+r*.44,y+r*.76),fill='#baad7a',width=3)
        else:
            draw.pieslice((x-r,y-r*.85,x+r,y+r*.85),0,180,fill=color)
            draw.arc((x-r,y-r*.67,x+r,y+r*.83),15,160,fill='#bc9f72' if food=='dumpling' else '#df9a2b',width=2)
            for dx in (-.59,-.24,.14,.49):
                draw.line((x+dx*r,y+r*.11,x+(dx+.08)*r,y+r*.36),fill='#dac69e' if food=='dumpling' else '#f8df85',width=2)
    else:
        ry = r*.64 if food in {'lotus','corn','edamame','rice','ginger'} else r*.79
        ellipse(draw,x,y,r,ry,color)
        ellipse(draw,x-r*.22,y-ry*.30,r*.44,ry*.26,'#f8edc7' if food!='cucumber' else '#cddba4')
        if food == 'lotus':
            for dx,dy in [(-.61,0),(-.28,-.36),(.30,-.35),(.62,.06),(.25,.33),(-.31,.32)]:
                ellipse(draw,x+dx*r,y+dy*r,max(2,r*.11),max(2,r*.09),'#a98969')
        if food == 'corn':
            for dx in (-.56,-.17,.21,.58):
                for dy in (-.22,.19): ellipse(draw,x+dx*r,y+dy*r,r*.09,r*.07,'#e2a53c')


def arranged(draw, ingredients, rng, cx, cy, spread_x, spread_y, count=22):
    if ingredients == ['fish']:
        piece(draw,'fish',cx,cy,58,rng)
        return
    for index in range(count):
        food = ingredients[index % len(ingredients)]
        r = rng.randint(15,28) if food not in {'fish','rice','ginger'} else (36 if food=='fish' else rng.randint(7,12))
        x = rng.gauss(cx, spread_x/2.9)
        y = rng.gauss(cy, spread_y/2.9)
        x = min(cx+spread_x,max(cx-spread_x,x))
        y = min(cy+spread_y,max(cy-spread_y,y))
        piece(draw,food,x,y,r,rng)


def knife(image, x, y):
    tool = Image.new('RGBA',(240,76))
    d = ImageDraw.Draw(tool)
    d.polygon([(9,15),(144,15),(157,30),(147,49),(51,52),(15,42)],fill='#a5aeaa')
    d.line((18,41,51,49,146,47),fill='#eef0df',width=3)
    d.rounded_rectangle((146,19,233,47),11,fill='#564a40')
    ellipse(d,171,33,4,4,'#c6b897')
    image.alpha_composite(tool.rotate(-27,Image.Resampling.BICUBIC,expand=True),(x,y))


def steam_lines(draw, rng, center, top):
    for off in (-75,-16,51):
        x = center+off
        draw.arc((x-13,top,x+23,top+63),90,264,fill='#f6edd8',width=4)
        draw.arc((x-22,top-31,x+13,top+31),270,449,fill='#f6edd8',width=4)


def art(row):
    dish, index, scene, ingredients = row
    rng = random.Random(f'{dish}-{index}')
    base = Image.new('RGBA',(WIDTH,HEIGHT),rng.choice(PALETTES))
    d = ImageDraw.Draw(base)
    d.polygon([(0,344),(250,432),(0,432)],fill='#b3aa94')
    d.line([(0,356),(216,432)],fill='#d4c8af',width=2)
    for _ in range(450):
        x,y=rng.randrange(WIDTH),rng.randrange(HEIGHT)
        d.point((x,y),fill=rng.choice(('#cabfa9','#f0e5cf','#d4c9b8')))
    shadow = Image.new('RGBA',base.size)
    ellipse(ImageDraw.Draw(shadow), 368, 262, 248, 112,(60,43,28,95))
    base.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(15)))
    d = ImageDraw.Draw(base)
    if scene == 'prep':
        d.rounded_rectangle((100,67,598,359),40,fill='#986b50')
        d.rounded_rectangle((100,56,598,345),40,fill='#bc8a61',outline='#a77554',width=3)
        for yy in (94,124,283,311): d.arc((120,yy-13,566,yy+23),7,166,fill='#ab7d56',width=2)
        foods=ingredients[:3]
        for j, food in enumerate(foods):
            cx = 350 + (j-(len(foods)-1)/2)*128
            arranged(d,[food],rng,cx,209 if j % 2 == 0 else 168,62,42,6)
        if dish != 'steamed-zongzi': knife(base,260,231)
    elif scene in {'wok','egg'}:
        d.line((527,230,668,130),fill='#53493b',width=25)
        ellipse(d,348,233,225,129,'#615547')
        ellipse(d,348,214,225,122,'#2f403b','#65736a',8)
        ellipse(d,348,221,177,89,'#435148')
        arranged(d,ingredients,rng,346,222,144,64,28)
        d.line((535,89,406,211),fill='#a5754e',width=15)
        polygon(d,398,216,33,[(-.84,-.22),(.25,-.84),(.82,-.48),(.45,.71),(-.47,.61)],'#b88756')
    elif scene in {'simmer','blanch','steam'}:
        d.rounded_rectangle((81,201,181,251),19,fill='#5e665b')
        d.rounded_rectangle((546,201,641,251),19,fill='#5e665b')
        d.rounded_rectangle((130,154,598,342),86,fill=AMBIENTS[scene],outline='#645d50',width=3)
        ellipse(d,364,170,236,106,'#c2b18d','#746c56',3)
        ellipse(d,364,176,207,87,'#a87646' if scene=='simmer' else '#9aafa5' if scene=='blanch' else '#c6ac78')
        if scene == 'steam':
            for yy in range(126,230,15):
                offset = 167-abs(178-yy)
                d.line((364-offset,yy,364+offset,yy),fill='#b09363',width=3)
        arranged(d,ingredients,rng,365,177,151,57,17 if scene=='simmer' else 14)
        for _ in range(23 if scene=='blanch' else 7):
            if scene == 'steam': break
            x,y=rng.randint(214,514),rng.randint(131,221)
            ellipse(d,x,y,3,2,None,'#ebd5a7',1)
        steam_lines(d,rng,364,86)
    else:
        ellipse(d,359,244,222,117,'#a7a58d')
        ellipse(d,359,232,223,112,'#f7ecd4','#b3b398',3)
        ellipse(d,359,228,191,83,'#e1d7b9','#a9a78e',2)
        arranged(d,ingredients,rng,359,225,139,61,24)
        if scene=='mix':
            d.line((433,216,573,117),fill='#966b4b',width=13)
            ellipse(d,431,218,20,13,'#ad835a')
        else:
            for k in range(2): d.line((550+k*11,338,661+k*11,276),fill='#805b43',width=5)
    out = Path('public/media/steps') / f'{dish}-{index}.webp' if index else Path('public/media') / f'{dish}.webp'
    noise = Image.effect_noise(base.size, 11).convert('RGB')
    Image.blend(base.convert('RGB'),noise,.045).save(out,quality=84,method=6)


def main():
    source = """
import {recipes} from './recipes.mjs';
import {familyRecipes} from './family-recipes.mjs';
import {detailedSteps} from './cooking-steps.mjs';
const familyIds = new Set(familyRecipes.map(({id}) => id));
const visible = (id) => !['water','oil','soy','salt','vinegar','oyster','sugar','starch','cola'].includes(id);
console.log(JSON.stringify(recipes.flatMap(recipe => {
  const fromRecipe = recipe.items.map(({id}) => id).filter(visible);
  const rows = detailedSteps(recipe).map((step, index) => {
    const priority = step.amounts.map(({id}) => id).filter(visible);
    const showAll = step.scene === 'serve' || step.scene === 'mix' || step.heat.includes('倒回');
    const foods = showAll || !priority.length ? fromRecipe : priority;
    return [recipe.id, index+1, step.scene, [...new Set(foods)]];
  });
  if (familyIds.has(recipe.id)) {
    rows.push([recipe.id, 0, ['煲汤','甜品'].includes(recipe.group) ? 'simmer' : 'serve', fromRecipe]);
  }
  return rows;
})));
"""
    rows = json.loads(subprocess.check_output(['node','--input-type=module','-e',source],encoding='utf-8'))
    selected = set(sys.argv[1:])
    if selected:
        unknown = selected.difference(row[0] for row in rows)
        if unknown:
            raise SystemExit(f"Unknown recipe IDs: {', '.join(sorted(unknown))}")
        rows = [row for row in rows if row[0] in selected]
    Path('public/media/steps').mkdir(parents=True,exist_ok=True)
    for row in rows:
        assert row[2] in SCENES
        assert all(food in FILL for food in row[-1])
        art(row)
    print(f'Rendered {len(rows)} cooking illustrations.')


if __name__ == '__main__':
    main()
