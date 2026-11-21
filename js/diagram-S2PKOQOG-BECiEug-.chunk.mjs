/*! third party licenses: js/vendor.LICENSE.txt */
import{a as g,f as w,a7 as C,n as v,U as u,a9 as P,w as z,ab as S,z as F,v as W,a8 as E,r as T,x as D,g as A}from"./NcSelect-BNn4Uy16.chunk.mjs";import{p as R}from"./chunk-4BX2VUAB-BMIDl2wI.chunk.mjs";import{p as Y}from"./treemap-KMMF4GRG-B4JNmKp6.chunk.mjs";import"./whiteboard-main.mjs";import"./index-B7-2tVOF.chunk.mjs";import"./vendor-D2kKKjiY.chunk.mjs";import"./index-CsFPlS7V.chunk.mjs";import"./index-BswEilqa.chunk.mjs";import"./index-vg7q3Iku.chunk.mjs";import"./NcModal-DFLK_BW9.chunk.mjs";import"./translation-DoG5ZELJ-BXUR7i66.chunk.mjs";import"./_plugin-vue2_normalizer-BhQxQe3v.chunk.mjs";import"./image-BAYRAK3T-hnkpZxDF.chunk.mjs";import"./useJwtStore-CrZuT650.chunk.mjs";import"./excalidraw-9yQcmCCJ.chunk.mjs";import"./NcTextField-DZHP0Dfw-SEfGkiWE.chunk.mjs";import"./NcCheckboxRadioSwitch-DJmw98x9-T_BYw9cc.chunk.mjs";import"./client-DIEYmXnD.chunk.mjs";import"./practice-CV82HXU9.chunk.mjs";import"./isEmpty-Cn8MLMzF.chunk.mjs";import"./line-DeeWMbCf.chunk.mjs";import"./array-Cg_lHFoG.chunk.mjs";import"./path-i7Zvihw6.chunk.mjs";import"./min-CJ1775eC.chunk.mjs";import"./_baseUniq-CcKC1-Ot.chunk.mjs";var H=T.packet,f,x=(f=class{constructor(){this.packet=[],this.setAccTitle=P,this.getAccTitle=z,this.setDiagramTitle=S,this.getDiagramTitle=F,this.getAccDescription=W,this.setAccDescription=E}getConfig(){const t=w({...H,...D().packet});return t.showBits&&(t.paddingY+=10),t}getPacket(){return this.packet}pushWord(t){t.length>0&&this.packet.push(t)}clear(){A(),this.packet=[]}},g(f,"PacketDB"),f),L=1e4,M=g((e,t)=>{R(e,t);let a=-1,o=[],n=1;const{bitsPerRow:l}=t.getConfig();for(let{start:r,end:s,bits:d,label:c}of e.blocks){if(r!==void 0&&s!==void 0&&s<r)throw new Error(`Packet block ${r} - ${s} is invalid. End must be greater than start.`);if(r??(r=a+1),r!==a+1)throw new Error(`Packet block ${r} - ${s??r} is not contiguous. It should start from ${a+1}.`);if(d===0)throw new Error(`Packet block ${r} is invalid. Cannot have a zero bit field.`);for(s??(s=r+(d??1)-1),d??(d=s-r+1),a=s,u.debug(`Packet block ${r} - ${a} with label ${c}`);o.length<=l+1&&t.getPacket().length<L;){const[p,i]=j({start:r,end:s,bits:d,label:c},n,l);if(o.push(p),p.end+1===n*l&&(t.pushWord(o),o=[],n++),!i)break;({start:r,end:s,bits:d,label:c}=i)}}t.pushWord(o)},"populate"),j=g((e,t,a)=>{if(e.start===void 0)throw new Error("start should have been set during first phase");if(e.end===void 0)throw new Error("end should have been set during first phase");if(e.start>e.end)throw new Error(`Block start ${e.start} is greater than block end ${e.end}.`);if(e.end+1<=t*a)return[e,void 0];const o=t*a-1,n=t*a;return[{start:e.start,end:o,label:e.label,bits:o-e.start},{start:n,end:e.end,label:e.label,bits:e.end-n}]},"getNextFittingBlock"),y={parser:{yy:void 0},parse:g(async e=>{const t=await Y("packet",e),a=y.parser?.yy;if(!(a instanceof x))throw new Error("parser.parser?.yy was not a PacketDB. This is due to a bug within Mermaid, please report this issue at https://github.com/mermaid-js/mermaid/issues.");u.debug(t),M(t,a)},"parse")},I=g((e,t,a,o)=>{const n=o.db,l=n.getConfig(),{rowHeight:r,paddingY:s,bitWidth:d,bitsPerRow:c}=l,p=n.getPacket(),i=n.getDiagramTitle(),h=r+s,b=h*(p.length+1)-(i?0:r),k=d*c+2,m=C(t);m.attr("viewbox",`0 0 ${k} ${b}`),v(m,b,k,l.useMaxWidth);for(const[$,B]of p.entries())N(m,B,$,l);m.append("text").text(i).attr("x",k/2).attr("y",b-h/2).attr("dominant-baseline","middle").attr("text-anchor","middle").attr("class","packetTitle")},"draw"),N=g((e,t,a,{rowHeight:o,paddingX:n,paddingY:l,bitWidth:r,bitsPerRow:s,showBits:d})=>{const c=e.append("g"),p=a*(o+l)+l;for(const i of t){const h=i.start%s*r+1,b=(i.end-i.start+1)*r-n;if(c.append("rect").attr("x",h).attr("y",p).attr("width",b).attr("height",o).attr("class","packetBlock"),c.append("text").attr("x",h+b/2).attr("y",p+o/2).attr("class","packetLabel").attr("dominant-baseline","middle").attr("text-anchor","middle").text(i.label),!d)continue;const k=i.end===i.start,m=p-2;c.append("text").attr("x",h+(k?b/2:0)).attr("y",m).attr("class","packetByte start").attr("dominant-baseline","auto").attr("text-anchor",k?"middle":"start").text(i.start),k||c.append("text").attr("x",h+b).attr("y",m).attr("class","packetByte end").attr("dominant-baseline","auto").attr("text-anchor","end").text(i.end)}},"drawWord"),U={draw:I},G={byteFontSize:"10px",startByteColor:"black",endByteColor:"black",labelColor:"black",labelFontSize:"12px",titleColor:"black",titleFontSize:"14px",blockStrokeColor:"black",blockStrokeWidth:"1",blockFillColor:"#efefef"},K=g(({packet:e}={})=>{const t=w(G,e);return`
	.packetByte {
		font-size: ${t.byteFontSize};
	}
	.packetByte.start {
		fill: ${t.startByteColor};
	}
	.packetByte.end {
		fill: ${t.endByteColor};
	}
	.packetLabel {
		fill: ${t.labelColor};
		font-size: ${t.labelFontSize};
	}
	.packetTitle {
		fill: ${t.titleColor};
		font-size: ${t.titleFontSize};
	}
	.packetBlock {
		stroke: ${t.blockStrokeColor};
		stroke-width: ${t.blockStrokeWidth};
		fill: ${t.blockFillColor};
	}
	`},"styles"),ft={parser:y,get db(){return new x},renderer:U,styles:K};export{ft as diagram};
//# sourceMappingURL=diagram-S2PKOQOG-BECiEug-.chunk.mjs.map
