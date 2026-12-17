import {expect,it} from "vitest";
import {protectWall} from "../../lib/segmentation/protectWall";
import {ADE} from "../../lib/segmentation/scene";

function sample(w=20) {
  const classes=new Uint8Array(w*w);
  const mask=new Uint8Array(w*w).fill(255);
  const pixels=new Uint8Array(w*w*4).fill(180);
  return {classes,mask,pixels,run:()=>protectWall(mask,{width:w,height:w,classes},pixels,w,w)};
}
it("never enlarges a partial selection or paints a known object",()=>{
  const s=sample();
  s.classes.set([ADE.windowpane,ADE.sofa,ADE.floor,ADE.door,ADE.cabinet,ADE.curtain,ADE.mirror]);
  s.mask[7]=0;
  s.mask[8]=90;
  expect([...s.run().slice(0,10)]).toEqual([0,0,0,0,0,0,0,0,90,255]);
});
it("protects the splashback above a stove, even inside a wall label",()=>{
  const s=sample();
  s.classes.fill(ADE.cabinet,0,20);
  s.classes[270]=71;
  expect(s.run()[230]).toBe(0);
  expect(s.mask[65]).toBe(255);
});
it("limits dark glazing on bright facades without removing uniformly dark walls",()=>{
  const s=sample();
  s.classes.fill(ADE.house);
  s.pixels.fill(40,0,80);
  expect(s.run()[5]).toBe(0);
  const dark=sample();
  dark.classes.fill(ADE.house);
  dark.pixels.fill(40);
  expect(dark.run()[10]).toBe(255);
});
it("softens the wall side of a coarse boundary without bleeding across",()=>{
  const m=protectWall(new Uint8Array(8).fill(255),{width:2,height:1,classes:new Uint8Array([0,8])},new Uint8Array(32),8,1);
  expect(m[3]).toBeGreaterThan(0);
  expect(m[3]).toBeLessThan(255);
  expect(m[4]).toBe(0);
});
it("preserves SAM masks when no scene is available",()=>{
  const s=sample();
  expect(protectWall(s.mask,null,s.pixels,20,20)).toBe(s.mask);
});
