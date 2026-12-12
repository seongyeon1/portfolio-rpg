// Build the tile level + tree/flower/water decoration entities.
export function buildTiles(C, MAP, TILE) {
  const level = addLevel(MAP, {
    tileWidth:  TILE,
    tileHeight: TILE,
    pos: vec2(0, 0),
    tiles: {
      '.': () => [ rect(TILE, TILE), color(C.grass) ],
      ',': () => [ rect(TILE, TILE), color(C.grass), 'flowerTile' ],
      '+': () => [ rect(TILE, TILE), color(C.path), 'pathTile' ],
      '=': () => [ rect(TILE, TILE), color(C.treeTrunk), 'bridgeTile' ],
      'p': () => [ rect(TILE, TILE), color(rgb(232, 222, 209)), 'plazaTile' ],
      'H': () => [ rect(TILE, TILE), color(C.grass), area(), body({ isStatic: true }), 'landmarkTile' ],
      'F': () => [ rect(TILE, TILE), color(rgb(232, 222, 209)), area(), body({ isStatic: true }), 'fountainTile' ],
      '#': () => [ rect(TILE, TILE), color(C.grass), area(), body({ isStatic: true }), 'wall', 'treeTile' ],
      '~': () => [ rect(TILE, TILE), color(C.waterBlue), area(), body({ isStatic: true }), 'wall', 'waterTile' ],
      '@': () => [ rect(TILE, TILE), color(C.path), 'spawn' ],
      '1': () => [ rect(TILE, TILE), color(C.path) ],
      '2': () => [ rect(TILE, TILE), color(C.path) ],
      '3': () => [ rect(TILE, TILE), color(C.path) ],
      '4': () => [ rect(TILE, TILE), color(C.path) ],
      '5': () => [ rect(TILE, TILE), color(C.path) ],
      '6': () => [ rect(TILE, TILE), color(C.path) ],
    },
  });

  // Trees: shadow + trunk + dark/light leaf layers for depth
  level.get('treeTile').forEach((tile) => {
    const cx = tile.pos.x + TILE / 2;
    const cy = tile.pos.y + TILE / 2;
    add([
      pos(cx, cy), anchor("center"), z(2), "deco",
      {
        draw() {
          drawEllipse({ pos: vec2(2, 22), radiusX: 16, radiusY: 4, color: C.inkDark, opacity: 0.22 });
          drawRect({ pos: vec2(-5, 4), width: 10, height: 18, color: C.treeTrunk });
          drawCircle({ pos: vec2(-12, -4), radius: 15, color: C.treeLeafDark });
          drawCircle({ pos: vec2(12, -4),  radius: 15, color: C.treeLeafDark });
          drawCircle({ pos: vec2(0, -14),  radius: 17, color: C.treeLeafDark });
          drawCircle({ pos: vec2(-9, -6),  radius: 11, color: C.treeLeaf });
          drawCircle({ pos: vec2(11, -6),  radius: 11, color: C.treeLeaf });
          drawCircle({ pos: vec2(0, -16),  radius: 13, color: C.treeLeaf });
        },
      },
    ]);
  });

  // Flowers
  level.get('flowerTile').forEach((tile) => {
    const cx = tile.pos.x + TILE / 2;
    const cy = tile.pos.y + TILE / 2;
    add([
      pos(cx, cy), anchor("center"), z(2), "deco",
      {
        draw() {
          drawCircle({ pos: vec2(-8, -6), radius: 4, color: C.flower });
          drawCircle({ pos: vec2(-8, -6), radius: 1.5, color: C.warpYellow });
          drawCircle({ pos: vec2(10, 8), radius: 3, color: C.cloudWhite });
          drawCircle({ pos: vec2(10, 8), radius: 1, color: C.warpYellow });
        },
      },
    ]);
  });

  // Water ripples
  level.get('waterTile').forEach((tile) => {
    const cx = tile.pos.x + TILE / 2;
    const cy = tile.pos.y + TILE / 2;
    const phase = (cx * 0.05) % (Math.PI * 2);
    add([
      pos(cx, cy), anchor("center"), z(2), "deco",
      {
        draw() {
          const off = Math.sin(time() * 2 + phase) * 2;
          drawRect({ pos: vec2(-22, -8 + off), width: 44, height: 2, color: C.cloudWhite, opacity: 0.6 });
          drawRect({ pos: vec2(-18, 8 - off),  width: 36, height: 2, color: C.cloudWhite, opacity: 0.4 });
        },
      },
    ]);
  });
  for (const tag of ['pathTile', 'plazaTile', 'bridgeTile']) {
    level.get(tag).forEach(tile => {
      const deco = add([pos(tile.pos), z(1), 'terrainDetail']);
      deco.onDraw(() => {
        if (tag === 'bridgeTile') {
          for (let y = 3; y < TILE; y += 9) {
            drawRect({pos: vec2(3,y), width:TILE-6,height:6,color:rgb(184,139,98)});
          }
          drawRect({pos:vec2(0,0),width:4,height:TILE,color:C.inkMid});
          drawRect({pos:vec2(TILE-4,0),width:4,height:TILE,color:C.inkMid});
        } else if (tag === 'plazaTile') {
          drawRect({pos:vec2(2,2),width:TILE-4,height:TILE-4,color:C.cloudWhite,opacity:0.25});
        } else {
          drawRect({pos:vec2(9,12),width:8,height:3,color:C.treeTrunk,opacity:0.15});
          drawRect({pos:vec2(34,39),width:5,height:3,color:C.treeTrunk,opacity:0.12});
        }
      });
    });
  }

  const roofs = [rgb(200,85,119),rgb(85,128,175),rgb(130,112,177),rgb(73,143,133),rgb(190,138,64),rgb(130,155,83)];
  const names = ['AGENT LAB','RAG WORKS','RESEARCH','MEDICAL LAB','DATA CLUB','FIRST STEPS'];
  level.get('landmarkTile').forEach((tile,i) => {
    const house=add([pos(tile.pos.add(TILE/2,TILE/2)),z(3),'landmark']);
    house.onDraw(() => {
      drawEllipse({pos:vec2(0,28),radiusX:45,radiusY:9,color:C.inkDark,opacity:0.15});
      drawRect({pos:vec2(-25,-22),width:50,height:48,color:C.cloudWhite,outline:{color:C.inkDark,width:2}});
      drawRect({pos:vec2(-31,-37),width:62,height:20,color:roofs[i],outline:{color:C.inkDark,width:2}});
      drawRect({pos:vec2(-23,-45),width:46,height:9,color:roofs[i]});
      drawRect({pos:vec2(-6,6),width:12,height:20,color:C.treeTrunk});
      for(const x of [-19,10]) {
        drawRect({pos:vec2(x,-9),width:10,height:12,color:C.waterBlue,outline:{color:C.inkMid,width:1}});
        drawRect({pos:vec2(x+4,-9),width:2,height:12,color:C.cloudWhite});
      }
      drawText({text:names[i],pos:vec2(0,40),size:9,anchor:'center',color:C.inkDark});
    });
  });
  level.get('fountainTile').forEach(tile => {
    const fountain=add([pos(tile.pos.add(TILE/2,TILE/2)),z(3),'fountain']);
    fountain.onDraw(() => {
      drawEllipse({pos:vec2(0,10),radiusX:28,radiusY:16,color:C.inkMid});
      drawEllipse({pos:vec2(0,5),radiusX:25,radiusY:13,color:C.cloudWhite});
      drawEllipse({pos:vec2(0,5),radiusX:20,radiusY:9,color:C.waterBlue});
      drawRect({pos:vec2(-4,-19),width:8,height:25,color:C.inkMid});
      drawEllipse({pos:vec2(0,-18),radiusX:13,radiusY:5,color:C.cloudWhite});
      drawCircle({pos:vec2(0,-26),radius:5,color:C.waterBlue});
      drawText({text:'CAREER VILLAGE',pos:vec2(0,42),size:10,anchor:'center',color:C.inkMid});
    });
  });

}
