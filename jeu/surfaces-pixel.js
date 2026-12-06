'use strict';

const tableArt = (() => {
  const sprite = (width, height, paint) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = false;
    paint(context);
    return canvas.toDataURL();
  };

  function pixels(context, rows, colors, left = 0, top = 0) {
    rows.forEach((row, y) => Array.from(row).forEach((value, x) => {
      if (!colors[value]) return;
      context.fillStyle = colors[value];
      context.fillRect(x + left, y + top, 1, 1);
    }));
  }

  const glyphs = {
    gem: [
      '....AAAA....','..AABBBBAA..','.ACCCBBBBDA.','ACCCBBDDDEEA',
      'ACCCBBBDDEEA','.ACCBBDDDEA.','..ACBBDDEA..','...ACDDDA...',
      '....ADDA....','.....AA.....'
    ],
    mine: [
      '.........R..','........RR..','......WRR...','......W.....',
      '...SSSSS....','..SNNNNSS...','.SNNNNDDDS..','.SNNDDDDS...',
      '.SDDDDDS....','..SSSSS.....'
    ],
    crown: [
      'Y...Y...Y','YY.YYY.YY','YYYYYYYYY','.YYYYYYY.','.YRYRYRY.',
      '.YYYYYYY.','..YYYYY..'
    ],
    latch: ['.AAA.','A...A','A...A','BBBBB','BBYBB','BBYBB','BBBBB']
  };
  const inks = { A:'#251b36',B:'#a766dc',C:'#e9bcff',D:'#6c41a5',E:'#492b68',
    R:'#f2a66d',W:'#dbba88',S:'#241e29',N:'#8f7579',Y:'#f6d184' };

  function tile(kind) {
    return sprite(24, 24, ctx => {
      const safe = kind === 'gem';
      const danger = kind === 'mine';
      const tones = safe ? ['#20182c','#6d4a84','#ab7fbe','#422b55']
        : danger ? ['#281922','#814857','#cf886f','#552935']
        : ['#191823','#4b4d60','#777b8f','#34364a'];
      ctx.fillStyle = tones[0];
      ctx.fillRect(0, 3, 24, 18);ctx.fillRect(3, 0, 18, 24);
      ctx.fillStyle = tones[1];
      ctx.fillRect(1, 4, 22, 16);ctx.fillRect(4, 1, 16, 22);
      ctx.fillStyle = tones[2];
      ctx.fillRect(4, 2, 15, 1);ctx.fillRect(2, 4, 1, 13);
      ctx.fillStyle = tones[3];
      ctx.fillRect(4, 4, 16, 16);ctx.fillRect(6, 20, 13, 1);
      ctx.fillStyle = tones[0];
      ctx.fillRect(5, 21, 14, 1);ctx.fillRect(21, 7, 1, 13);
      if (safe || danger) {
        pixels(ctx, glyphs[kind], inks, 6, 7);
      } else {
        pixels(ctx, ['..BB....','.B..B..B','B....BB.','.....B..','....B...'], {B:'#606378'}, 5, 6);
        pixels(ctx, glyphs.latch, {A:'#84735e',B:'#554952',Y:'#b9a17c'}, 10, 11);
        ctx.fillStyle='#242432';ctx.fillRect(16, 17, 3, 1);ctx.fillRect(5, 16, 2, 1);
      }
    });
  }

  function card(back) {
    return sprite(30, 44, ctx => {
      ctx.fillStyle='#21191d';ctx.fillRect(0, 2, 30, 40);ctx.fillRect(2, 0, 26, 44);
      ctx.fillStyle=back?'#8f5d47':'#b2885f';ctx.fillRect(1, 3, 28, 38);ctx.fillRect(3, 1, 24, 42);
      ctx.fillStyle=back?'#4b2c3b':'#f1deb2';ctx.fillRect(3, 4, 24, 36);
      ctx.strokeStyle=back?'#bd8a58':'#cfa876';ctx.strokeRect(4.5, 5.5, 21, 33);
      if (back) {
        for (let y=8;y<38;y+=4) for (let x=7;x<25;x+=4) {
          ctx.fillStyle=(x+y)%8?'#663c49':'#75434a';
          ctx.fillRect(x, y, 2, 2);
        }
        ctx.fillStyle='#2e2432';ctx.fillRect(8, 15, 14, 15);ctx.fillRect(6, 18, 18, 9);
        pixels(ctx, glyphs.crown, inks, 11, 19);
      } else {
        ctx.fillStyle='#e3c697';ctx.fillRect(5, 37, 19, 1);
        ctx.fillStyle='#f9ecc9';ctx.fillRect(5, 6, 19, 1);
      }
    });
  }

  function forgeBoard(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width=width*2;canvas.height=height*2;
    const ctx=canvas.getContext('2d');ctx.scale(2,2);
    const wood=['#513329','#64402c','#50312c','#72492f','#573729'];
    ctx.fillStyle='#262025';ctx.fillRect(0,0,width,height);
    for(let i=0,x=5;x<width-5;i++,x+=31){
      ctx.fillStyle=wood[i%wood.length];ctx.fillRect(x,5,30,height-10);
      ctx.fillStyle='#9c653b';ctx.fillRect(x+2,5,1,height-10);
      ctx.fillStyle='#39262a';ctx.fillRect(x+29,5,1,height-10);
      for(let y=10;y<height-8;y+=27){
        const offset=(i*17+y*3)%17;
        ctx.fillStyle='#3d2828';ctx.fillRect(x+5+offset,y,1,7+(i+y)%8);
        ctx.fillStyle='#835538';ctx.fillRect(x+6+offset,y+1,1,5);
        for(let segment=0;segment<3;segment++){
          const grainX=x+6+((offset+segment*5)%20);
          const grainY=y+segment*3;
          ctx.fillStyle=segment===1?'#80573e':'#48312c';
          ctx.fillRect(grainX,grainY,.5,2+(i+y+segment)%7);
          ctx.fillRect(grainX+.5,grainY+2,.5,2);
        }
      }
    }
    for(let y=29;y<254;y+=3){
      const half=Math.floor((y-28)*.48)+12;
      ctx.fillStyle='#2e272c';ctx.fillRect(width/2-half,y,3,3);ctx.fillRect(width/2+half-3,y,3,3);
      ctx.fillStyle='#b17b51';ctx.fillRect(width/2-half+3,y,2,3);ctx.fillRect(width/2+half-5,y,2,3);
    }
    for(const y of [5,height-10]){
      ctx.fillStyle='#342628';ctx.fillRect(5,y,width-10,5);
      ctx.fillStyle='#bb8a55';ctx.fillRect(7,y,width-14,1);
    }
    for(const x of [10,width-18])for(const y of [12,98,184,height-26]){
      ctx.fillStyle='#2c2327';ctx.fillRect(x-1,y,9,10);
      ctx.fillStyle='#906747';ctx.fillRect(x,y,7,8);
      ctx.fillStyle='#dbb77c';ctx.fillRect(x+.5,y+.5,6,1);
      ctx.fillStyle='#543c34';ctx.fillRect(x+2,y+3,3,3);
      ctx.fillStyle='#c19a67';ctx.fillRect(x+2,y+3,1,1);
    }
    return canvas;
  }

  function brassPeg(ctx, x, y, lit) {
    const left=Math.round(x)-3,top=Math.round(y)-3;
    ctx.fillStyle='#34262b';ctx.fillRect(left,top+1,7,6);
    ctx.fillStyle=lit?'#fbdf9c':'#b48b60';ctx.fillRect(left+1,top,5,5);
    ctx.fillStyle='#ebcc8d';ctx.fillRect(left+1,top+1,3,1);
    ctx.fillStyle='#73503d';ctx.fillRect(left+2,top+5,4,1);
  }

  function brassBall(ctx,x,y){
    const left=Math.round(x*2)/2-5,top=Math.round(y*2)/2-5;
    pixels(ctx,[
      '...SSSS...','..SYYYYS..','.SYWWYYYS.','SYWWYYYYDS','SYWYYYYDDS',
      'SYYYYYDDDS','SYDDDDDDDS','.SDDDDDS..','..SSSSS...'
    ],{S:'#34272a',Y:'#ce9c51',W:'#f8d888',D:'#9e692f'},left,top);
    ctx.fillStyle='#fce7a8';ctx.fillRect(left+3.5,top+2.5,1.5,1);
  }

  return {tile,card,forgeBoard,brassPeg,brassBall};
})();

const illustratedObjects=new Image();
illustratedObjects.addEventListener('load',()=>document.body.classList.add('hd-surfaces'),{once:true});
illustratedObjects.src=new URL('../assets/objets-tables-hd.webp',document.currentScript.src);
