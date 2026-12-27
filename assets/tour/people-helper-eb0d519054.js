self.window=self;const PHONE=!0,TAU=Math.PI*2,PI=Math.PI,clamp=(o,e,n)=>Math.max(e,Math.min(n,o)),CREW={pieces:{}},HAIR={on:!0},KURTA={on:!0},THREE={DoubleSide:2,BufferGeometry:class{constructor(){this.attributes={}}setAttribute(o,e){this.attributes[o]=e}setIndex(o){this.index=o}},BufferAttribute:class{constructor(o,e){this.array=o,this.itemSize=e,this.count=o.length/e}},MeshStandardMaterial:class{constructor(o){this.o=o,this.defines={STANDARD:""}}}},HANDS_GLSL=`
        float crewRough,crewBump,crewFlat,crewFlesh;
        float hline(float x,float w){float a=fwidth(x)*.8+1e-5;return 1.-smoothstep(w-a*.5,w+a,abs(x));}
        vec3 handColour(vec3 c,vec3 p,float d,float s){
          crewRough=.55;c*=1.-.10*exp(-pow((p.y-1.085)/.035,2.))*smoothstep(.0,-.03,p.z); /* the elbow */
          if(s<.04)return c;
          float on=smoothstep(.04,.40,s),near=1.-smoothstep(1.1,3.2,length(vViewPosition)),palm=smoothstep(.10,-.45,d)*on,back=smoothstep(.05,.55,d)*on;
          c=mix(c,c*vec3(1.10,.99,.96)+vec3(.050,.027,.020),palm*.70);
          float tip=smoothstep(3.1,3.9,s);c=mix(c,c*vec3(1.13,.89,.85),tip*.55*(1.-.4*palm));
          float a=exp(-pow((s-1.97)/.16,2.)),b=exp(-pow((s-2.97)/.13,2.)),k=exp(-pow((s-1.02)/.17,2.));
          c*=1.-(.17*a+.13*b+.09*k)*back;c=mix(c,c*vec3(1.08,.92,.88),(a+b+k)*back*.5);
          if(near>.01){
            float w=sin(s*92.+sin(p.y*310.+p.z*240.)*1.1),f=(a+.8*b)*back*near;c*=1.+.07*w*f;crewBump+=w*f*.00022;
            float q=max(max(hline(s-1.10,.014),hline(s-2.02,.014)),max(hline(s-2.99,.012),hline(s-1.96,.008)))*smoothstep(-.20,-.45,d)*on;
            if(s<1.02&&d<-.25){vec2 h=vec2(p.z,p.y);float r=smoothstep(-.25,-.45,d)*smoothstep(.10,.25,s);q=max(q,.9*r*max(hline(length(h-vec2(.044,.806))-.0385,.0005)*step(h.x,.030),max(hline(h.y-.7850-.26*(.022-h.x)*(.35+9.*max(0.,.01-h.x)),.0005)*step(abs(h.x),.030),hline(h.y-.7700+.0045-.9*max(0.,h.x+.004)*.35,.0005)*step(h.x,.016))));}
            c*=1.-.34*q*near;c=mix(c,c*vec3(1.,.80,.76),q*near*.6);crewBump-=q*near*.00045;
            float t=smoothstep(.25,.6,s)*smoothstep(1.02,.86,s)*smoothstep(.55,.85,d);float z=p.z*1.;t*=max(max(exp(-pow((z-.026)/.0035,2.)),exp(-pow((z-.008)/.0035,2.))),max(exp(-pow((z+.011)/.0035,2.)),exp(-pow((z+.028)/.0035,2.))));crewBump+=t*near*.0008;c*=1.+.05*t*near;
          }
          float n=smoothstep(.46,.60,d)*smoothstep(3.40,3.47,s)*smoothstep(4.06,3.99,s);
          if(n>0.){float rim=1.-smoothstep(.60,.72,d)*smoothstep(3.46,3.54,s),edge=smoothstep(3.86,3.90,s),moon=smoothstep(3.62,3.56,s);
            vec3 e=mix(c*vec3(1.13,.93,.92)+vec3(.085,.056,.052),vec3(.70,.60,.52),edge*.65);e=mix(e,e*1.10+.03,moon*.6);e*=1.-.30*rim;c=mix(c,e,n);crewRough=mix(crewRough,.24,n*(1.-rim));crewBump+=n*near*.0005;}
          return c;
        }
      `,SHOES_GLSL=`
        float stitch(float d,float along){return cline(d,.0042)*step(.30,fract(along));}
        vec3 shoeColour(vec3 c,vec3 p,float r,float white){
          vec2 q=vec2((vAux.x-.5)*2.,vAux.y);float x=abs(q.x),near=1.-smoothstep(1.,3.2,length(vViewPosition));clothKind=F_LEATHER;clothAt=vec2(p.z,p.y+abs(p.x)*.8)/.06;clothDeep=.16;clothShade=.5;clothFuzz=0.;
          if(r==14.){crewRough=.85;clothKind=F_CANVAS;clothAt=p.xz/.020;clothDeep=.5;clothShade=.8;return white>.5?vec3(.80,.81,.84):vec3(.022);}
          if(white>.5){ // sports shoe: mesh in front, smooth leather round the heel, toe and lace stays, two navy bars on the side
            float cap=q.y-(.815-.10*q.x*q.x),stay=x-(.40+.10*smoothstep(.72,.60,q.y)),tongue=step(stay,0.)*step(.30,q.y)*step(q.y,.735);
            float knit=smoothstep(.0,.006,-cap)*step(0.,stay)*smoothstep(.50,.53,q.y+.10*x);
            if(knit+tongue>.5){clothKind=F_MESH;clothAt=vec2(p.x*.8+p.y,p.z)/.060;clothDeep=.45;clothShade=1.;c*=.94;}
            float l=max(stitch(cap,q.x*22.),stitch(cap+.018,q.x*22.+.5));l=max(l,stitch(stay-.035,q.y*46.)*step(.33,q.y)*step(q.y,.75));l=max(l,stitch(q.y-.18-.05*x,x*20.));
            c*=1.-.32*l*near;crewBump-=(cline(cap,.006)+cline(stay,.010)*step(.33,q.y)*step(q.y,.75))*near*.0007;c*=1.-.22*(cline(cap,.005)+cline(stay,.012)*step(.33,q.y)*step(q.y,.74));
            for(int i=0;i<5;i++){float e=length(vec2((x-.50)*.040,(q.y-.462-.054*float(i))*.26));c=mix(c,vec3(.16),(1.-smoothstep(.0014,.0022,e))*near*.8);}
            float bar=min(abs(q.y-.36-.30*(x-.78)),abs(q.y-.43-.30*(x-.78)));c=mix(c,vec3(.020,.034,.13),(1.-smoothstep(.013,.017,bar))*step(.60,x));
            crewRough=.58;return c;}
          // black lace-up: toe cap, two rows of stitches, fine creases where the foot bends, a soft polish
          float cap=q.y-(.835-.07*q.x*q.x),wing=q.y-(.735-.33*x*x),l=max(stitch(cap-.012,q.x*26.),stitch(cap+.016,q.x*26.+.5));l=max(l,max(stitch(wing,x*30.),stitch(wing+.022,x*30.+.5)));l=max(l,stitch(x-.40,q.y*50.)*step(.36,q.y)*step(q.y,.72));
          clothShade=.30;clothDeep=.09;c=c*1.05+vec3(.0015);c+=vec3(.014)*l*near;crewBump-=(cline(cap,.006)+cline(wing,.006)+cline(x-.36,.012)*step(.34,q.y)*step(q.y,.72))*near*.0006;
          float f=exp(-pow((q.y-.775)/.030,2.))*(1.-smoothstep(.75,.95,x));crewBump+=f*near*.00035*sin(q.y*520.+sin(q.x*9.)*2.);
          for(int i=0;i<5;i++){float e=length(vec2((x-.46)*.038,(q.y-.462-.054*float(i))*.26));c=mix(c,vec3(.05),(1.-smoothstep(.0012,.0020,e))*near);}
          crewRough=.24+.22*f;return c;
        }
      `,TWIST_GLSL=`
        void crewUntwist(float i,inout vec3 p,inout vec3 n){if(i<4.5)return;vec4 w=cw(TWISTT);bool left=mod(i,2.)<.5,up=i<6.5;float a=up?(left?w.y:w.x):(left?w.w:w.z);if(abs(a)<.01)return;
          a*=(up?smoothstep(1.36,1.10,p.y):smoothstep(1.085,.880,p.y))-1.;float c=cos(a),d=sin(a),x=left?.160:-.160;p.x-=x;p.xz=vec2(c*p.x+d*p.z,c*p.z-d*p.x);p.x+=x;n.xz=vec2(c*n.x+d*n.z,c*n.z-d*n.x);}
      `,LAP_GLSL=`        void crewLapped(vec3 r,vec2 pan,vec3 X,vec3 Z,vec3 H1,vec3 u1,vec3 H2,vec3 u2,inout vec3 q,inout vec3 m){
          float in_=pan.y,side=abs(pan.x)>.02?sign(pan.x):r.z>0.?1.:-1.,low=smoothstep(1.02,.90,r.y)*max(smoothstep(-.005,.085,abs(r.z)),abs(pan.x));if(low<=0.)return;vec3 H,u;float L=max(length(X),1e-4);X/=L;Z/=L;
          #ifndef HERO
          L*=.88;
          #endif
          float sum=0.,big=0.;vec3 go=vec3(0.),nn=vec3(0.),m1=m/max(length(m),1e-5); // both thighs lift the cloth, each as much as it reaches; it runs out to the side, so no point is left behind by its neighbour
          for(int i=0;i<2;i++){float k=float(i)+1.;if(i==0){H=H1;u=u1;}else{H=H2;u=u2;}vec3 a=-u/max(length(u),1e-5),F=cross(a,X);float fl=length(F);if(fl<.08)continue;F*=side/fl;vec3 d=q-H;float t=dot(d,a)/L,x=abs(dot(d,normalize(mix(X,cross(F,a)*side,smoothstep(.55,.95,length(cross(a,cross(Z,X)))))))/L)/.088,f=dot(d,F)/L; // sideways is measured across the body, for a lifted thigh across the thigh, also when it lies out to the side

            float top=(side>0.?.120-.016*crewHung:.110-.004*crewHung)*(1.-smoothstep(.55,1.55,x))+.004-.006*in_,e=max(0.,top-f)*smoothstep(-.11,.01,t)*(1.-smoothstep(1.0,2.0,x))*(1.-crewLay)*smoothstep(.08,.30,fl)*(1.-smoothstep(.10,.45,-side*dot(a,Z)));e=min(e,.20)*mix(1.,1.-smoothstep(.45,1.0,dot(d,cross(F,a))/L*side*(k*2.-3.)/.088),smoothstep(.0,.35,dot(a,cross(Z,X))));e*=1.-min(1.,abs(pan.x))*(1.-smoothstep(.10,.40,abs(dot(a,Z))));/* beside the slit of a kurta nothing lifts while somebody only stands */if(e>0.){ // with the knee at the chest the outer side stays down, else its inner side turns out
              // a thigh lifts only the side it moves to: in a deep crouch front and back used to be pushed against each other and the cloth at the hip turned inside out
float up=smoothstep(.15,.95,abs(dot(a,Z))),w=e*e;sum+=w;big=max(big,e);go+=w*(F*e+a*e*.75*up*(1.-crewHung));nn+=w*mix(m1,F,clamp(e*14.,0.,.75));}}
          if(sum<=0.)return;go*=L/sum;nn/=max(length(nn),1e-6);
          q+=go*low;m=mix(m,nn*length(m),low);}
`,BUILD_GLSL=`
        void crewBuild(inout vec3 crewP,float am){
          vec4 b0=cw(BODYT),b1=cw(BODYT+1.);vec3 p=crewP,t=p,a=p;float y=p.y,sx=p.x<0.?-1.:1.;
          if(am<.999){float w=exp(-pow((y-1.05)/.10,2.)),h=exp(-pow((y-.87)/.11,2.)),c=exp(-pow((y-1.25)/.12,2.)),b=exp(-pow((y-1.03)/.11,2.));
            t.x*=1.+b0.w*w+b1.x*h+.6*b0.y*c+b0.x*smoothstep(1.14,1.30,y)*smoothstep(1.48,1.41,y)+1.6*b0.z*b;
            t.z=.005+(p.z-.005)*(1.+.5*b0.w*w+.7*b1.x*h*smoothstep(.02,-.05,p.z)+b0.y*c)+b0.z*b*smoothstep(-.03,.10,p.z)-.006*exp(-pow((y-1.28)/.09,2.))*smoothstep(.02,-.06,p.z);
            t.y-=.005*smoothstep(.05,.15,abs(p.x))*smoothstep(1.24,1.36,y);
            if(crewReg==4.&&y<.86){float k=b1.z*smoothstep(.22,.40,y)*smoothstep(.86,.74,y) /* the turned-up hem keeps its own width: its layers lie millimetres apart and used to cut through each other */,m=sx*.085;t.x=m+(p.x-m)*(1.+k);t.x=sx*max(sx*t.x,min(sx*p.x,.0015));t.z=p.z*(1.+k)+(t.z-p.z)*smoothstep(.74,.86,y);t.x=mix(t.x,p.x*(1.+b1.x*h),smoothstep(.76,.86,y));}
          }
          if(am>.001){vec2 m=vec2(sx*.1527,.003);a.xz=m+(p.xz-m)*(1.+b1.y*(1.-.5*smoothstep(.90,.84,y)));a.x+=sx*b0.x*.165;a.y-=.005;}
          crewP=mix(t,a,smoothstep(.10,.90,am));
        }
        /* a hem lies on the thigh that comes up or goes back under it: q, m = place and normal after the bones, r = the point in the rest pose */
        #ifndef ONCE
        void crewLap(vec3 r,vec2 pan,inout vec3 q,inout vec3 m){ // pan: front or back panel beside a side slit, and 1 on the inside of a turned hem
          float in_=pan.y,side=abs(pan.x)>.02?sign(pan.x):r.z>0.?1.:-1.,low=smoothstep(1.02,.90,r.y)*max(smoothstep(-.005,.085,abs(r.z)),abs(pan.x));if(low<=0.)return;vec3 A,X,Z,H,u,h2,x2;crewSkin(0.,vec3(0.,.84,0.),vec3(1.,0.,0.),A,X);crewSkin(0.,vec3(0.,.84,0.),vec3(0.,0.,1.),A,Z);float L=max(length(X),1e-4);X/=L;Z/=L;
          #ifndef HERO
          L*=.88;
          #endif
          float sum=0.,big=0.;vec3 go=vec3(0.),nn=vec3(0.),m1=m/max(length(m),1e-5); // both thighs lift the cloth, each as much as it reaches; it runs out to the side, so no point is left behind by its neighbour
          for(int i=0;i<2;i++){float k=float(i)+1.;crewSkin(k,crewJ(k),vec3(0.,1.,0.),H,u);vec3 a=-u/max(length(u),1e-5),F=cross(a,X);float fl=length(F);if(fl<.08)continue;F*=side/fl;vec3 d=q-H;float t=dot(d,a)/L,x=abs(dot(d,normalize(mix(X,cross(F,a)*side,smoothstep(.55,.95,length(cross(a,cross(Z,X)))))))/L)/.088,f=dot(d,F)/L; // sideways is measured across the body, for a lifted thigh across the thigh, also when it lies out to the side

            float top=(side>0.?.120-.016*crewHung:.110-.004*crewHung)*(1.-smoothstep(.55,1.55,x))+.004-.006*in_,e=max(0.,top-f)*smoothstep(-.11,.01,t)*(1.-smoothstep(1.0,2.0,x))*(1.-crewLay)*smoothstep(.08,.30,fl)*(1.-smoothstep(.10,.45,-side*dot(a,Z)));e=min(e,.20)*mix(1.,1.-smoothstep(.45,1.0,dot(d,cross(F,a))/L*side*(k*2.-3.)/.088),smoothstep(.0,.35,dot(a,cross(Z,X))));e*=1.-min(1.,abs(pan.x))*(1.-smoothstep(.10,.40,abs(dot(a,Z))));/* beside the slit of a kurta nothing lifts while somebody only stands */if(e>0.){ // with the knee at the chest the outer side stays down, else its inner side turns out
              // a thigh lifts only the side it moves to: in a deep crouch front and back used to be pushed against each other and the cloth at the hip turned inside out
float up=smoothstep(.15,.95,abs(dot(a,Z))),w=e*e;sum+=w;big=max(big,e);go+=w*(F*e+a*e*.75*up*(1.-crewHung));nn+=w*mix(m1,F,clamp(e*14.,0.,.75));}}
          if(sum<=0.)return;go*=L/sum;nn/=max(length(nn),1e-6);
          q+=go*low;m=mix(m,nn*length(m),low);}
        #else // the same, with the answers of the bones already given (bodies.js)
${LAP_GLSL}        #endif
        void crewNeck(inout vec3 crewP){float k=cw(BODYT+1.).w*exp(-pow((crewP.y+.30*crewP.z-1.442)/.034,2.));crewP.xz=vec2(0.,-.004)+(crewP.xz-vec2(0.,-.004))*(1.+k);}
      `,SWAY_GLSL=`
        // p: the point before the bones move it. Hanging things lean as a whole, more towards their end, and never go into the body. Tie, card and bag belong to motion, plaits to hair
        void crewSway(float reg,vec2 au,inout vec3 p){
          vec4 s=cw(SWAYT);float y=p.y,x=s.x,z=s.y,w=s.w,go=s.z;
          if(reg==2.||reg==6.){float t=clamp((1.04-y)/.26,0.,2.1);t*=t;float o=reg==6.?.55:1.;vec2 e=vec2(p.x,p.z)/max(length(p.xz),.02);p.x+=(x*.050+w*.0025*e.x*e.x)*t*o;p.z+=(z*.050-go*.004)*t*o;p.xz+=e*(.004*abs(go)+.0025*w*sin(p.x*21.+p.z*17.+w*3.))*t*o;}
          else if(reg==9.){float t=clamp((.92-y)/.88,0.,1.);p.x+=(x*.12+w*.006*sin(y*7.+w*2.))*t*t;p.z+=(z*.12-go*.022)*t*t;}
          else if(reg==23.){float t=clamp((1.30-y)/.70,0.,1.);t*=t;p.x+=(x*.22+w*.030*(.6+.4*sin(y*9.+p.x*14.)))*t;p.z+=min(.012,z*.22-go*.050-abs(w)*.022)*t;}
        }
      `,UNIFORM_GLSL=`
        // the round school badge: q from its middle, its rim at 1. white: the paler one of the house jacket
        vec4 schoolBadge(vec2 q,float white){
          float l=length(q),a=1.-smoothstep(.97,1.03,l);if(a<=0.)return vec4(0.);
          vec3 ring=vec3(.47,.018,.034),mid=mix(vec3(.13,.40,.66),vec3(.80,.73,.72),white),e=mix(mid,ring,smoothstep(.64,.68,l));
          float an=atan(q.x,q.y)*3.8197186,t=abs(fract(an)-.5);e=mix(e,vec3(.86,.80,.70),(1.-smoothstep(.055,.085,abs(l-.83)))*(1.-smoothstep(.20,.30,t))*step(.5,abs(floor(an)+.5-12.)*.5));
          e=mix(e,vec3(.84,.78,.70),1.-smoothstep(.015,.035,abs(l-.655)));if(white>.5)e=mix(e,vec3(.86,.80,.78),smoothstep(.90,.93,l));
          // a lamp on an open book
          vec3 gold=mix(vec3(.70,.42,.07),ring,white);float s=max(abs(q.x)-.20+.20*q.y,abs(q.y-.06)-.36),b=max(abs(q.x)-.42,abs(q.y+.34-.12*abs(q.x))-.085);e=mix(e,gold,1.-smoothstep(-.02,.03,min(s,b)));e=mix(e,vec3(.30,.09,.03),(1.-smoothstep(.02,.05,abs(q.x)))*step(abs(q.y-.02),.34)*.6);
          return vec4(e,a);}
        // three lines, d metres below the first one
        float three(float d){float k=abs(d-.0165*clamp(floor(d/.0165+.5),0.,2.));float a=fwidth(d)*.7+1e-5;return 1.-smoothstep(.0040-a,.0040+a,k);}
        // the house jacket: collar and yoke in the house colour, three white stripes across chest and arms, navy below, zip, elastic hem and cuffs. With a hood: all navy, piping and zip band in the house colour
        vec3 houseJacket(vec3 p,vec2 x,float arm,float hood,vec3 house,vec3 navy){
          float ax=abs(p.x),front=step(0.,p.z),collar=step(.5,x.x),seam=p.y>1.215?cstep(mix(.137,.158,smoothstep(1.225,1.365,p.y)),ax):step(.5,arm),body=(1.-seam)*(1.-collar),sl=seam*(1.-collar);vec3 c=navy;
          if(hood<.5){c=mix(navy,house,max(collar,body*cstep(1.226,p.y)));c=mix(c,vec3(.80,.80,.82),max(body,sl)*three(1.2195-p.y));
            float z=front*(1.-sl);c=mix(c,vec3(.012,.014,.022),z*cline(p.x,.0042));c=mix(c,vec3(.10,.105,.12)*(.7+.6*step(.5,fract(p.y*260.))),z*cline(p.x,.0014));c*=1.-.22*z*cline(ax-.0085,.0008);
          }else{float z=front*(1.-sl);c=mix(c,house,z*cline(p.x,.0110));c=mix(c,vec3(.012,.014,.022),z*cline(p.x,.0036));c=mix(c,vec3(.45,.46,.48),z*cline(p.x,.0012));c=mix(c,house,collar*(1.-smoothstep(.30,.42,x.y))*0.);
            float w=.108-.030*smoothstep(1.10,1.215,p.y);c=mix(c,house,front*body*cline(ax-w,.0023)*step(p.y,1.222));c=mix(c,house,front*body*cline(p.y-1.222,.0023)*step(w,ax)*0.);
            c=mix(c,house,sl*step(.0,p.x*sign(p.x)-.150)*max(cline(p.y-1.215-.35*p.z,.0045),cline(p.y-1.192-.35*p.z,.0045)));}
          float rib=body*step(p.y,.832)+sl*step(p.y,.900);if(rib>.5){float a=sl>.5?atan(p.z,ax-.1525)*.05:atan(p.x,p.z)*.16;c*=.80+.24*step(.5,fract(a*330.));crewBump-=.0006*step(.5,fract(a*330.));c*=1.-.35*max(cline(p.y-.832,.0012)*body,cline(p.y-.900,.0012)*sl);}
          vec4 b=schoolBadge(vec2(p.x-.086,p.y-(hood>.5?1.262:1.272))/(hood>.5?.027:.0215),1.-hood);c=mix(c,b.rgb,b.a*front*body*step(p.x*0.,1.));
          return c;}
        // the pullover without sleeves: x.x = 20 times the way to the edge of the V or of the arm hole, x.y = 1 where the edge is turned in. Two white lines along both, ribs across the edges, up the trunk and, deeper, in the band round the hips.
        // rib(): light and dark of one rib, u counted in ribs; they fade out before they are as small as the points of the picture, so nothing shimmers
        float rib(float u,float w){return (smoothstep(.12,.38,abs(fract(u)-.5))*2.-1.)*(1.-smoothstep(.12,.36,w));}
        vec3 pullover(vec3 p,vec2 x,vec3 wool){
          float d=x.x*.05,ax=abs(p.x),hole=step(.105,ax),a=atan(p.x,p.z-.012)*.15915494,edge=1.-cstep(.0205,d),band=(1.-cstep(.8815,p.y))*(1.-edge);
          float u=a*150.,b=hole>.5?atan(p.z,p.y-1.330)*.15915494*96.:p.z>0.?p.y*235.:a*96.,wu=min(fwidth(u),fwidth(fract(a)*150.)),wb=fwidth(b);
          float t=rib(u,wu),e=rib(b,wb),h=mix(t*mix(.55,1.,band),e*.8,edge);
          vec3 c=wool*(1.+.13*h);crewBump+=.00075*h;
          c*=1.-.30*cline(p.y-.8815,.0010)*(1.-edge)-.24*cline(d-.0205,.0009);
          float l=max(cline(d-.0050,.0017),cline(d-.0118,.0017))*(1.-x.y)*max(hole,smoothstep(-.004,.018,p.z));c=mix(c,vec3(.70,.74,.76)*(1.+.10*e),l);
          vec4 s=schoolBadge(vec2(p.x-.091,p.y-1.246)/.0245,0.);float on=s.a*step(0.,p.z);crewBump+=.0010*on;return mix(c,s.rgb,on);}
        // the navy blazer: two quiet lines and a darker band, woven both ways
        vec3 quietCheck(vec3 c,vec2 w){vec2 f=abs(fract(w)-.5),a=fwidth(w)+.012,l=(1.-smoothstep(vec2(.020),vec2(.020)+a,abs(f-.13))),d=1.-smoothstep(vec2(.10),vec2(.13),abs(f-.42));return c*(1.-.09*(d.x+d.y))+vec3(.0021,.0025,.0036)*(l.x+l.y);}
        // how far a point of the girls' waistcoat is from the edges of its neck and of its arm holes (their course is read from the piece itself)
        float seg3(vec3 p,vec3 a,vec3 b){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
        float vestEdge(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=1.;if(q.y<1.19)return d;
          if(q.x<.134){d=min(d,seg3(q,vec3(0.0000,1.2078,0.1326),vec3(0.0060,1.2095,0.1325)));d=min(d,seg3(q,vec3(0.0060,1.2095,0.1325),vec3(0.0137,1.2192,0.1319)));d=min(d,seg3(q,vec3(0.0137,1.2192,0.1319),vec3(0.0341,1.2787,0.1288)));d=min(d,seg3(q,vec3(0.0341,1.2787,0.1288),vec3(0.0484,1.3189,0.1178)));d=min(d,seg3(q,vec3(0.0484,1.3189,0.1178),vec3(0.0610,1.3573,0.1002)));d=min(d,seg3(q,vec3(0.0610,1.3573,0.1002),vec3(0.0672,1.3721,0.0904)));d=min(d,seg3(q,vec3(0.0672,1.3721,0.0904),vec3(0.0733,1.3906,0.0744)));d=min(d,seg3(q,vec3(0.0733,1.3906,0.0744),vec3(0.0845,1.4107,0.0537)));d=min(d,seg3(q,vec3(0.0845,1.4107,0.0537),vec3(0.0894,1.4241,0.0334)));d=min(d,seg3(q,vec3(0.0894,1.4241,0.0334),vec3(0.0906,1.4293,0.0220)));d=min(d,seg3(q,vec3(0.0906,1.4293,0.0220),vec3(0.0953,1.4331,0.0120)));d=min(d,seg3(q,vec3(0.0953,1.4331,0.0120),vec3(0.0943,1.4332,0.0080)));d=min(d,seg3(q,vec3(0.0943,1.4332,0.0080),vec3(0.0939,1.4380,0.0088)));d=min(d,seg3(q,vec3(0.0939,1.4380,0.0088),vec3(0.0933,1.4328,0.0094)));d=min(d,seg3(q,vec3(0.0933,1.4328,0.0094),vec3(0.0926,1.4344,0.0089)));d=min(d,seg3(q,vec3(0.0926,1.4344,0.0089),vec3(0.1077,1.4320,0.0019)));d=min(d,seg3(q,vec3(0.1077,1.4320,0.0019),vec3(0.1056,1.4338,-0.0034)));d=min(d,seg3(q,vec3(0.1056,1.4338,-0.0034),vec3(0.0903,1.4452,-0.0186)));d=min(d,seg3(q,vec3(0.0903,1.4452,-0.0186),vec3(0.0811,1.4488,-0.0341)));d=min(d,seg3(q,vec3(0.0811,1.4488,-0.0341),vec3(0.0741,1.4440,-0.0506)));d=min(d,seg3(q,vec3(0.0741,1.4440,-0.0506),vec3(0.0655,1.4418,-0.0591)));d=min(d,seg3(q,vec3(0.0655,1.4418,-0.0591),vec3(0.0309,1.4486,-0.0723)));d=min(d,seg3(q,vec3(0.0309,1.4486,-0.0723),vec3(0.0000,1.4511,-0.0768)));}
          if(q.x>.100){d=min(d,seg3(q,vec3(.141,1.337,-.076),vec3(.140,1.326,-.074)));d=min(d,seg3(q,vec3(.140,1.326,-.074),vec3(.138,1.308,-.063)));d=min(d,seg3(q,vec3(.138,1.308,-.063),vec3(.134,1.296,-.065)));d=min(d,seg3(q,vec3(.134,1.296,-.065),vec3(.137,1.280,-.058)));d=min(d,seg3(q,vec3(.137,1.280,-.058),vec3(.140,1.272,-.050)));d=min(d,seg3(q,vec3(.140,1.272,-.050),vec3(.139,1.262,-.029)));d=min(d,seg3(q,vec3(.139,1.262,-.029),vec3(.140,1.255,.010)));d=min(d,seg3(q,vec3(.140,1.255,.010),vec3(.140,1.258,.034)));d=min(d,seg3(q,vec3(.140,1.258,.034),vec3(.140,1.265,.051)));d=min(d,seg3(q,vec3(.140,1.265,.051),vec3(.131,1.280,.072)));d=min(d,seg3(q,vec3(.131,1.280,.072),vec3(.128,1.297,.082)));d=min(d,seg3(q,vec3(.128,1.297,.082),vec3(.127,1.309,.085)));d=min(d,seg3(q,vec3(.127,1.309,.085),vec3(.131,1.340,.082)));d=min(d,seg3(q,vec3(.131,1.340,.082),vec3(.137,1.370,.066)));d=min(d,seg3(q,vec3(.137,1.370,.066),vec3(.139,1.394,.041)));d=min(d,seg3(q,vec3(.139,1.394,.041),vec3(.139,1.413,.009)));d=min(d,seg3(q,vec3(.139,1.413,.009),vec3(.141,1.417,-.019)));d=min(d,seg3(q,vec3(.141,1.417,-.019),vec3(.141,1.412,-.042)));d=min(d,seg3(q,vec3(.141,1.412,-.042),vec3(.142,1.393,-.066)));d=min(d,seg3(q,vec3(.142,1.393,-.066),vec3(.142,1.365,-.077)));d=min(d,seg3(q,vec3(.142,1.365,-.077),vec3(.141,1.337,-.076)));}
          return d;}
      `,HEM_ROWS="f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f1ZWVlZWVlZWVlZWVlZWf39WNDQ0NDQ0NDQ0NDQ0NDQ0VjQZGRkZGRkZGRkZGRkZGRkZ/v7+/v7+/v7+/v7+/v7+/trc3d7f39/e3dza2djX2NnAwcjOzc/Q0MvMzb/Bv7+/p6mstry8v8C+vLm4rKqnppeYm6KqsLG0tLSxramgm5iYl5iboqmvs7a2tbKtqqCbpaKkpKWsubq7vL2+u7e0qX9/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f1ZWVlZWVlZWVlZWVlZWf39WNDQ0NDQ0NDQ0NDQ0NDQ0VjQZGRkZGRkZGRkZGRkZGRkZ/v7+/v7+/v7+/v7+/v7+/tza2djX2Nna3N3e39/f3t3JwcC/v7/Bv83My9DQz83Otaypp6anqqy4uby+wL+8uaqim5iXmJugqa6xtLS0sbCpopuYl5iboKqusrW2trGvs6ulpKSipam0ubu+vby7ug==",KURTA_GLSL=`
        #if __VERSION__ >= 300
        // place D of the hung sheet for a point of the rest kurta, and its normal n laid along the sheet. pan: front or back panel beside the slit
        void crewSheet(vec3 p,vec2 pan,float slot,vec3 n,out vec3 D,out vec3 m){
          float z=p.z-.015,w=atan(p.x,z),R=length(vec2(p.x,z));bool front=abs(pan.x)>.02?pan.x>0.:z>0.;if(!front&&w<0.)w+=6.2831853;if(front&&w>3.1)w-=6.2831853;
          float c=clamp(front?(w+1.5707963)*3.8197186:(w-1.5707963)*3.8197186,-.45,12.45),r=clamp((.935-p.y)*19.693654,0.,9.4),ic=clamp(floor(c+.5),0.,12.),ir=clamp(floor(r+.5),0.,9.),f=c-ic,g=r-ir;
          vec3 wc=vec3(.5*(.5-f)*(.5-f),.75-f*f,.5*(.5+f)*(.5+f)),wr=vec3(.5*(.5-g)*(.5-g),.75-g*g,.5*(.5+g)*(.5+g)),dc=vec3(f-.5,-2.*f,f+.5),dr=vec3(g-.5,-2.*g,g+.5),A=vec3(0.),B=vec3(0.);D=vec3(0.);
          ivec2 o=ivec2(int(ic)+(front?0:15),int(ir)+int(slot+.5));
          for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec3 q=texelFetch(crewT,o+ivec2(i,j),0).xyz;D+=wc[i]*wr[j]*q;A+=dc[i]*wr[j]*q;B+=wc[i]*dr[j]*q;}
          vec3 e=vec3(cos(w),0.,-sin(w)),n0=vec3(sin(w),0.,cos(w));A+=e*R*.26179939;B+=vec3(0.,-.05077778,0.);vec3 a=normalize(A),N=normalize(cross(B,A));
          m=dot(n,e)*a+dot(n,vec3(0.,-1.,0.))*cross(a,N)+dot(n,n0)*N;
        }
        #endif
      `,HAIR_F=`
        #ifdef STRANDS
        #ifdef PRIN
        #define PARTK 1.22
        #define PARTF .0
        #else
        #define PARTK 1.
        #define PARTF .9
        #endif
        uniform mediump sampler2DArray crewStrand; /* layer 0: eight locks side by side; layer 1: a sheet that repeats */
        float hairOn=0.,hairA=1.,hairId=.5,hairDeep=1.,hairGrey=0.,hairLow=.5,hairHenna=0.,crewLight=0.,hairFar=0.; /* hairFar: strands thinner than a point of the picture */
        // colour of the strands, their edge and what lies between them
        vec3 hairStrand(float r,vec3 p,vec3 c){
          hairOn=1.;float ao=clamp(vAux.z,0.,1.),grey=vWho.w,part=0.;vec4 s;float v;
          if(r>40.5&&r<41.5){hairA=1.;v=1.;}else if(r>38.5){ // one strand
            hairId=r<39.5?fract(floor(vAux.x*255.+.5)*.618034):vAux.x;v=vAux.y;hairLow=fract(hairId*17.3);hairDeep=.60+.40*fract(hairId*9.7);hairA=vWho.z*(1.-.7*smoothstep(.80,1.,v))*(r<39.5?smoothstep(.16,.52,vWho.z):1.);/* far thinner than a point: left out, else it is a row of dots on the forehead */hairFar=1.-smoothstep(.25,1.,vWho.z);if(r>39.5){hairA=vWho.z;hairDeep=.4;}
          }else if(vAux.x>8.5){ // a sheet of strands: drawn over and over, twice at different sizes so that nobody sees it repeat
            vec2 q=vec2(vAux.x-20.,vAux.y);q.x*=.5;s=texture(crewStrand,vec3(q,1.));vec4 w=texture(crewStrand,vec3(q*vec2(.27,.21)+.37,1.));
            float far=smoothstep(.01,.05,max(length(dFdx(q)),length(dFdy(q))));
            hairFar=far;hairId=mix(s.b,.5,far*.6);hairDeep=mix(s.g,.62,far*.5)*(.72+.56*w.g);hairLow=w.b;
            float e=vWho.z,F=r>37.5?.05:mix(.0095,max(vHairT.x,.0095),smoothstep(.95,1.25,abs(atan(p.x,p.z-.009))));v=.6;
            if(e<F*1.05){float raw=texture(crewStrand,vec3(q*vec2(2.7,F>.02&&r<36.5?5.5:1.3)+.21,1.)).b,fine=mix(raw,.5,far*.7),k=r>37.5?e*20.:smoothstep(0.,F,e);k=k*1.28-.08-fine;hairA=smoothstep(mix(-.15,-.50,far),mix(.17,.62,far),k)*smoothstep(-.0002,mix(.0004,.0030,far),e);if(r>37.5&&vAux.y>1.4){float t=fract(vAux.y*25.+raw*9.7);hairA*=mix(smoothstep(.0,.12,t)*smoothstep(.62,.48,t),.5,far);}} // stubble: short strokes
            float w0=vAux.y*.085;if(r<36.5&&e-w0>.0030&&w0<.006)part=(1.-smoothstep(.0008,.0021,w0+(hairId-.5)*.0014))*(1.-(vHairT.y>.5?.0:PARTF)*smoothstep(.060,.078,p.z));
          }else{ // a lock
            float cell=floor(vAux.x),u=clamp((vAux.x-cell-.25)*2.,.012,.988)/* a margin on both sides: a point on the rim of a small card must not read the drawing next door */,card=floor(vAux.y*.5);v=vAux.y-card*2.;vec2 q=vec2((cell+u)*.125,v);
            vec2 d=fwidth(q)*vec2(LOCKW,LOCKH);float lod=max(0.,log2(max(d.x,d.y)));s=texture(crewStrand,vec3(q,0.));float cov=max(s.r,.003);
            hairFar=smoothstep(.2,1.8,lod);hairDeep=clamp(s.g/cov,0.,1.);hairId=fract(clamp(s.b/cov,0.,1.)*.8+card*.0625);hairLow=fract(card*.618);hairA=mix(clamp((cov-.42)/max(fwidth(cov),.12)+.5,0.,1.),min(1.,cov*1.22),smoothstep(.4,1.8,lod)); // seen small, a loose lock is a veil, not a board
            if(cell>3.5&&cell<5.5)hairA*=1.-smoothstep(.15,1.2,lod);if(lod>1.)hairA*=smoothstep(.10,.24,hairA); // single fine hairs thinner than a point are not seen: drawn small they were black teeth along the hairline; there the skin has its painted fine hairs
          }
          if(hairA<.04)discard;
          // a grey hair here and there, more of them at the temples
float g=0.;if(grey>0.){float t=1.03-grey*(.72+.60*smoothstep(1.640,1.585,p.y)*smoothstep(-.045,.0,p.z)+.16*smoothstep(1.60,1.54,p.y));g=smoothstep(t-.10,t+.10,fract(hairId*3.31+.13)*.82+hairLow*.20);g=mix(g,smoothstep(.0,1.,(1.02-t)*1.25),smoothstep(.0,.45,hairFar));}hairGrey=g; /* from far the grey hairs melt into one tone, no salt */
          c=mix(vec3(dot(c,vec3(.33,.45,.22))),c,.55)*mix(vec3(1.),vec3(1.25,1.03,.88),fract(hairId*3.7)*.6);c=mix(c,vec3(.135,.131,.126),g*.88);
          #ifdef PRIN
          hairHenna=max(1.-smoothstep(.015,.085,length(vec3(p.x*.75,p.y-1.650,p.z-.085))),.75*exp(-p.x*p.x/.00030)*smoothstep(1.60,1.64,p.y));c=mix(c,c*vec3(2.2,1.06,.82)+vec3(.005,.0008,.0003),hairHenna*(.30+.30*hairId)); // henna at the front and along the parting
          #endif
          c=c*(.45+.75*hairDeep)*mix(.80,1.,smoothstep(.0,.30,v))*mix(.40,1.,smoothstep(.10,.95,ao))*(.75+.5*hairId);
          if(r>41.5){hairDeep*=.45;return c*.55*(.6+.6*hairId);}if(r>40.5){hairA=1.;hairDeep=1.;crewLight=1.;return vec3(.62,.63,.64);}if(r>39.5)return vec3(.0035,.0028,.0025);if(part>0.&&r<36.5){hairDeep*=1.-part;c=mix(c,mix(vTone2*vec3(.50,.47,.46),vec3(.30,.012,.016),step(.5,vHairT.y)*smoothstep(vHairT.y>1.5?.040:.052,vHairT.y>1.5?.055:.068,p.z)),part*PARTK*(vHairT.y>1.5?.95:.72));} // the parting
          if(r>37.5&&r<38.5&&vAux.x>8.5){float q=hairA;hairA=mix(q,smoothstep(.02,.22,q),hairFar);c=mix(c,mix(vTone2*vec3(.40,.36,.34),c,smoothstep(.06,.62,q)),hairFar);hairDeep*=mix(1.,.5,hairFar);} // a beard from far: thin places are a shadow on the skin, no pattern of dots
          return c;
        }
        #endif
        `,HAIR_NORMAL=`
        #ifdef STRANDS
        if(hairOn>.5){normal=normalize(vNormal);if(dot(normal,vViewPosition)<0.)normal=normalize(normal-1.25*normalize(vViewPosition)*dot(normal,normalize(vViewPosition)));}
        #endif`,HAIR_LIGHT=`
        #ifdef STRANDS
        if(hairOn>.5){
          vec3 V=normalize(vViewPosition),N=normal,T=normalize(vEyeG),dc=max(material.diffuseColor,vec3(1e-4));float ao=clamp(vAux.z,0.,1.),id=mix(hairId,.52,hairFar*.72);
          vec3 sun=reflectedLight.directDiffuse/dc;
          #ifndef HERO
          /*ROOM*/sun*=smoothstep(.10,.30,sky0); /* the crowd asks no shadow: under a roof the sky tells that there is no sun */
          #endif
          T=normalize(T+N*(hairLow-.5)*(1.-.75*hairFar)*(vRestP.w>36.5&&vRestP.w<37.5?.75:.30));float matt=vHairT.z;vec3 T1=normalize(T+N*(-.10+(id-.5)*.24)),T2=normalize(T+N*(.14+(id-.5)*.36));
          reflectedLight.directDiffuse=vec3(0.);reflectedLight.directSpecular=vec3(0.);
          vec3 tint=mix(vTone*4.+vec3(.030,.019,.012)+hairHenna*vec3(.120,.016,.004),vec3(.26),hairGrey);
          #if NUM_DIR_LIGHTS > 0
          vec3 L=directionalLights[0].direction,H=normalize(L+V);float nl=dot(N,L),lit=smoothstep(-.25,.65,nl)*(.35+.65*ao);
          float a=dot(T1,H),b=dot(T2,H);a=max(0.,1.-a*a);b=max(0.,1.-b*b);a*=a;a*=a;a*=a;float a2=a*a;a2*=a2;a2*=a2;b*=b;b*=b;b*=b; /* sin^64 and sin^16 */
          float tl=dot(T,L),kd=sqrt(max(0.,1.-tl*tl));
          reflectedLight.directDiffuse=sun*dc*lit*(.35+.65*kd)*(1.+.9*matt);
          reflectedLight.directSpecular=sun*lit*hairDeep*(vRestP.w>36.5&&vRestP.w<37.5?.60:1.)*(a2*(.07+.22*id*id)*(1.-.35*hairFar)*vec3(1.,.97,.93)*(1.-.96*matt)+b*(.08+.26*fract(id*5.3))*tint*(1.-.72*matt));
          // light that comes through thin edges from behind
          float back=pow(clamp(dot(V,-L),0.,1.),3.)*pow(1.-abs(dot(N,V)),2.);reflectedLight.directSpecular+=sun*back*tint*.9*kd;
          #endif
          // the sky in the strands
          vec3 nt=normalize(N-T*dot(N,T)+(id-.5)*.5*cross(N,T));float vt=dot(V,T+N*(id-.5)*.25),f=1.-clamp(dot(nt,V),0.,1.);f=.020+.20*f*f*f;
          vec3 R=inverseTransformDirection(normalize(nt*sqrt(max(0.,1.-vt*vt))-T*vt),viewMatrix);float see=clamp(sky0+2.*dot(skyD,R),0.,1.);
          vec3 warm=giSun*gB.rgb*gB.rgb*.6,amb=reflectedLight.indirectDiffuse/dc;reflectedLight.indirectSpecular=max(amb*(.55+.45*max(R.y,0.)),giSky*see*(.36+.64*max(R.y,0.))*mix(2.6,1.,smoothstep(.12,.45,sky0))+warm*(.55+.45*dot(R,kN))*(1.-.7*smoothstep(.15,.5,sky0)))*f*(.15+.85*hairDeep)*(.6+.8*id)*(.4+.6*ao)*(1.-.68*matt);
          reflectedLight.indirectDiffuse*=1.25;
          diffuseColor.a=hairA;
        }
        #endif
        `,hairLoop=()=>{const o=THREE.ShaderChunk.lights_fragment_begin,e="geometry.normal = normal;";return o.split(e).length!==2||!HAIR.on?"#include <lights_fragment_begin>":o.replace(e,`#if defined(STRANDS)&&NUM_DIR_LIGHTS>0
	geometry.normal = hairOn > .5 ? directionalLights[ 0 ].direction : normal;
#else
	geometry.normal = normal;
#endif`)},hairDefs=o=>{HAIR.on&&(o.alphaToCoverage=!0,Object.assign(o.defines,{STRANDS:"",LOCKW:(PHONE?512:1024)+".",LOCKH:(PHONE?256:512)+"."}))};function strandDots(o,e,n,k){const u=o/8;let P=20261224;const w=()=>(P=P*16807%2147483647)/2147483647,p=()=>(w()+w()+w()-1.5)*.82,A=(r,f)=>{const h=n(r,f).getContext("2d",{willReadFrequently:!0});return h.fillStyle="#000",h.fillRect(0,0,r,f),h},b=26,v=new Float32Array(b+1),F=(r,f,h,R,z,X,O,U)=>{const H=1/b;r.beginPath();for(let _=0;_<=b;_++)v[_]=f(_*H);for(let _=0;_<=b;_++){const W=_*H,c=h+(R-h)*W,m=z*.5*Math.min(1,W*9+.35)*(U?Math.pow(1-W,.55)+.04:1);_?r.lineTo(v[_]-m,c):r.moveTo(v[_]-m,c)}for(let _=b;_>=0;_--){const W=_*H,c=h+(R-h)*W,m=z*.5*Math.min(1,W*9+.35)*(U?Math.pow(1-W,.55)+.04:1);r.lineTo(v[_]+m,c)}r.closePath(),r.fillStyle=`rgb(255,${X*255|0},${O*255|0})`,r.fill()},l=o/1024,M=A(o,e),D=A(o,e),I=[];[{n:165,a:.47,b:.42,wave:.012,end:.62,w:2.8},{n:165,a:.47,b:.38,wave:.035,end:.66,w:2.8},{n:115,a:.45,b:.15,wave:.03,end:.45,w:2.6},{n:46,a:.44,b:.36,wave:.05,end:.5,w:2.4},{n:9,a:.34,b:.44,wave:.09,end:.6,w:2},{n:34,a:.46,b:.46,wave:.06,end:.75,w:1.9},{n:120,a:.42,b:.38,wave:.02,end:.28,w:3,curl:1},{n:75,a:.45,b:.28,wave:.07,end:.45,w:2.6}].forEach((r,f)=>{const h=[0,1,2];for(const R of h)I.push(()=>{const z=M;z.save(),z.beginPath(),z.rect(f*u,0,u,e),z.clip();const X=Math.round(r.n/3),O=Array.from({length:5},()=>[p()*.8,w()*6,(w()-.5)*.16]);for(let U=0;U<X;U++){const H=Math.max(-1,Math.min(1,(w()*2-1)*(r.n<60,1))),_=O[U%5],W=w()*6,c=r.wave*(.4+w()),m=1+w()*2.2,q=w(),a=r.n<20?.1:.32,i=e*(1-r.end*Math.pow(w(),1.35)-.01),y=e*((f<2?.05:.17)*w()*w()+(r.n<60?.06*w():0)),N=B=>{const C=B*B*(3-2*B),G=r.a+(r.b-r.a)*C;let Q=H*G;return Q+=(_[0]*G-Q)*a*C,Q+=c*Math.sin(B*m*6+W)*(.25+B)+_[2]*C*.5,r.curl&&(Q+=.105*Math.sin(B*25+_[1]*.35+H*.8)*Math.min(1,B*5)),(f+.5+Math.max(-.485,Math.min(.485,Q)))*u},j=r.w*l*(.65+.7*w()),T=.3+.33*R+.12*w();F(z,N,y,i,j*1.7,T*.42,q,!0),F(z,N,y,i,j,Math.min(1,T+.06),q,!0)}z.restore()})});for(let r=0;r<4;r++)I.push(()=>{for(let h=0;h<190;h++){const R=w()*o,z=p()*.03*e,X=p()*.012*e,O=w()*6.283,U=w()*6.283,H=w(),_=.22+.24*r+.1*w(),W=e/512*(2.6+2.4*w()),c=m=>R+z*Math.sin(m*6.2832+O)+X*Math.sin(m*12.566+U);for(const m of[-o,0,o])R+m<-40||R+m>o+40||(F(D,q=>c(q)+m,0,e,W*1.8,_*.45,H,!1),F(D,q=>c(q)+m,0,e,W,Math.min(1,_+.05),H,!1))}});const t=(r,f)=>(r.set((f?D:M).getImageData(0,0,o,e).data,f*o*e*4),r);if(k)return{jobs:I,half:t,canvases:[M.canvas,D.canvas]};for(const r of I)r();return t(t(new Uint8Array(o*e*8),0),1)}function growHair(o){const{h:e,d:n}=o,k=n.length,u=new Uint8Array(k);for(let l=0;l<k;l++){const M=n.charCodeAt(l);u[l]=M-35-(M>92?1:0)}const P={};let w=0;for(const l in e.len)P[l]=w,w+=e.len[l];const p=l=>{const M=u[P[l]++],D=M<224?M:M<255?(M-224<<8)+u[P[l]++]:(P[l]+=2,(u[P[l]-2]<<8)+u[P[l]-1]);return D&1?-(D+1)/2:D/2},A=e.step,b=[0,1.575,.017],v=(l,M)=>({P:new Float32Array(l*3),N:new Float32Array(l*3),bone:new Uint8Array(l*4),aux:new Float32Array(l*3),mor:new Float32Array(l*4),T:new Uint16Array(M),v:0,i:0}),F=l=>{const M={},D=M.src={g:[],c:[],r:l.r};let I=0,d=0;for(const[f,h,R,,z]of l.g)I+=(f+(R?1:0))*h+(z?2:0),d+=(R?f:f-1)*(h-1)*6+(z?f*6:0);const t=v(I,d);for(const[f,h,R,z,X]of l.g){const O=new Int32Array(f*h*3);for(let a=0;a<3;a++)for(let i=0;i<f;i++)for(let y=0;y<h;y++){const N=(i*h+y)*3+a;O[N]=p("gp")+(y?O[N-3]:0)+(i?O[N-h*3]:0)-(i&&y?O[N-h*3-3]:0)}const U=[0,1,2,3,4].map(()=>{const a=new Float32Array(f*h);for(let i=0;i<f;i++){let y=0;for(let N=0;N<h;N++)a[i*h+N]=y+=p("gm")}return a}),H=t.v,_=f+(R?1:0),W=D.g.push({M:f,K:h,closed:R,reg:z,P:Float32Array.from(O,a=>a*A),e:U[1].map(a=>a*2e-4),sw:U[4].map(a=>a/40)}),c=(a,i,y)=>O[((a%f+f)%f*h+i)*3+y]*A;let m=[0,0,0];if(X)for(let a=0;a<f;a++)for(let i=0;i<3;i++)m[i]+=c(a,h-1,i)/f;for(let a=0;a<_;a++)for(let i=0;i<h;i++){const y=t.v++,N=a%f,j=N*h+i,T=R?a-1:Math.max(0,a-1),B=R?a+1:Math.min(f-1,a+1),C=Math.max(0,i-1),G=Math.min(h-1,i+1),Q=c(B,i,0)-c(T,i,0),J=c(B,i,1)-c(T,i,1),Y=c(B,i,2)-c(T,i,2);let K=c(a,G,0)-c(a,C,0),s=c(a,G,1)-c(a,C,1),x=c(a,G,2)-c(a,C,2),g=Math.hypot(K,s,x)||1;K/=g,s/=g,x/=g;let S=J*x-Y*s,L=Y*K-Q*x,E=Q*s-J*K;g=Math.hypot(S,L,E)||1,S/=g,L/=g,E/=g;let te=c(a,i,0)-b[0],se=c(a,i,1)-b[1],ue=c(a,i,2)-b[2];if(R&&z===37){let ae=0,ie=0,re=0;for(let Z=0;Z<f;Z++)ae+=c(Z,i,0),ie+=c(Z,i,1),re+=c(Z,i,2);te=c(a,i,0)-ae/f,se=c(a,i,1)-ie/f,ue=c(a,i,2)-re/f}z!==19&&S*te+L*se+E*ue<0&&(S=-S,L=-L,E=-E),t.P.set([c(a,i,0),c(a,i,1),c(a,i,2)],y*3),t.N.set([S,L,E],y*3),t.mor.set([K,s,x,-U[4][j]/40],y*4);const me=U[2][j]/64+(R&&a===f?Math.round((U[2][(f-1)*h+i]-U[2][i])/64*f/(f-1)):0);t.aux.set(z===19?[me,U[3][j]/64,U[0][j]/40]:[20+me,U[3][j]/64,U[0][j]/40],y*3),t.bone.set([0,U[1][j],24,z],y*4)}const q=R?f:f-1;for(let a=0;a<q;a++)for(let i=0;i<h-1;i++){const y=H+a*h+i,N=y+h;t.T.set([y,N,y+1,N,N+1,y+1],t.i),t.i+=6}if(X){const a=t.v;for(const i of[0,1]){t.P.set(m,t.v*3);const y=Math.hypot(...m.map((N,j)=>N-b[j]))||1;t.N.set(m.map((N,j)=>(N-b[j])/y),t.v*3),t.mor.set([1,0,0,0],t.v*4),t.aux.set([20,.5,.6],t.v*3),t.bone.set([0,254,24,z],t.v*4),t.v++}for(let i=0;i<f;i++){const y=H+i*h+h-1;t.T.set([y,y+h,a,y,a,y+h],t.i),t.i+=6}}}M.cap=t,I=d=0;for(const[f,h]of l.c)I+=f*2*h,d+=(f-1)*6*h;const r=v(I,d);for(const[f,h]of l.c)for(let R=0;R<h;R++){const z=[0,1,2].map(()=>{const T=[];for(let B=0;B<f;B++){const C=p("cp");T.push(B===0?C:B===1?T[0]+C:2*T[B-1]-T[B-2]+C)}return T.map(B=>B*A)}),X=p("cm")*5e-4,O=p("cm"),U=p("cm")/40,H=p("cm")/20,_=p("cm"),W=p("cm")/20,c=p("cm"),m=[p("cm")/20,p("cm")/20,p("cm")/20],q=m[0]||m[1]||m[2],a={K:f,P:new Float32Array(f*3),w:X,cell:O,shade:U,roll:H,tail:_,D:q?m:null,sw:new Float32Array(f),len:0};D.c.push(a);for(let T=0;T<f;T++){for(let B=0;B<3;B++)a.P[T*3+B]=z[B][T];T&&(a.len+=Math.hypot(z[0][T]-z[0][T-1],z[1][T]-z[1][T-1],z[2][T]-z[2][T-1]))}let i=0;const y=r.v,N=Math.cos(H),j=Math.sin(H);for(let T=0;T<f;T++){i+=p("cm"),a.sw[T]=i/40;const B=Math.max(0,T-1),C=Math.min(f-1,T+1);let G=z[0][C]-z[0][B],Q=z[1][C]-z[1][B],J=z[2][C]-z[2][B],Y=Math.hypot(G,Q,J)||1;G/=Y,Q/=Y,J/=Y;let K=q?m[0]:z[0][T]-b[0],s=q?m[1]:z[1][T]-Math.min(b[1],z[1][T]+0),x=q?m[2]:z[2][T]-b[2];!q&&!_&&(s=z[1][T]-b[1]),Y=K*G+s*Q+x*J,K-=Y*G,s-=Y*Q,x-=Y*J,Y=Math.hypot(K,s,x)||1,K/=Y,s/=Y,x/=Y;let g=Q*x-J*s,S=J*K-G*x,L=G*s-Q*K;const E=K*N+g*j,te=s*N+S*j,se=x*N+L*j;g=g*N-K*j,S=S*N-s*j,L=L*N-x*j;const ue=T/(f-1),me=X*.5*(1+(W-1)*ue);for(const ae of[-1,1]){const ie=r.v++,re=_?.92:.35,Z=_?.25:.8,$=_?.34:.16,V=E*re+K*Z+ae*g*$,ne=te*re+s*Z+ae*S*$,de=se*re+x*Z+ae*L*$,oe=Math.hypot(V,ne,de)||1;r.P.set([z[0][T]+ae*g*me,z[1][T]+ae*S*me,z[2][T]+ae*L*me],ie*3),r.N.set([V/oe,ne/oe,de/oe],ie*3),r.mor.set([G,Q,J,-i/40],ie*4),r.aux.set([O+(ae>0?.75:.25),ue*.998+c*2,U],ie*3),r.bone.set([0,254,24,_===2?38:_?37:36],ie*4)}}for(let T=0;T<f-1;T++){const B=y+T*2;r.T.set([B,B+1,B+2,B+1,B+3,B+2],r.i),r.i+=6}}return M.locks=r,M};return{list:e.m,build:F,lash:e.lash}}const mirrorHair=o=>{const e={P:o.P.slice(),N:o.N.slice(),T:o.T.slice(),mor:o.mor.slice(),bone:o.bone,aux:o.aux};for(let n=0;n<e.P.length;n+=3)e.P[n]=-e.P[n],e.N[n]=-e.N[n];for(let n=0;n<e.mor.length;n+=4)e.mor[n]=-e.mor[n];for(let n=0;n<e.T.length;n+=3){const k=e.T[n];e.T[n]=e.T[n+1],e.T[n+1]=k}return e};function thinMesh(o){const{P:e,T:n,A:k,K:u,tag:P,E:w}=o,p=e.length/3,A=[1,2,0],b=[];let v=Uint32Array.from(n);const F=new Uint32Array(p),l=new Uint32Array(p);{let c=16;for(;c<p*2;)c<<=1;const m=new Int32Array(c).fill(-1);c--;for(let q=0;q<p;q++){const a=e[q*3],i=e[q*3+1],y=e[q*3+2];let N=(Math.imul(Math.round(a*65536),73856093)^Math.imul(Math.round(i*65536),19349663)^Math.imul(Math.round(y*65536),83492791))&c;for(l[q]=q;;){const j=m[N];if(j<0){m[N]=q,F[q]=q;break}if(e[j*3]===a&&e[j*3+1]===i&&e[j*3+2]===y){F[q]=j,l[q]=l[j],l[j]=q;break}N=N+1&c}}}const M=new Int32Array(p).fill(-1),D=new Int32Array(p).fill(-1),I=new Uint8Array(p);{const c=new Uint32Array(p+1);for(let a=0;a<v.length;a++)c[v[a]+1]++;for(let a=0;a<p;a++)c[a+1]+=c[a];const m=new Uint32Array(v.length),q=c.slice();for(let a=0;a<v.length;a+=3)for(let i=0;i<3;i++)m[q[v[a+i]]++]=v[a+A[i]];for(let a=0;a<p;a++)for(let i=c[a];i<c[a+1];i++){const y=m[i];let N=!1;for(let j=c[y];j<c[y+1];j++)if(m[j]===a){N=!0;break}N||(M[a]=M[a]===-1?y:-2,D[y]=D[y]===-1?a:-2)}for(let a=0;a<p;a++){if(F[a]!==a)continue;let i=3;const y=l[a];y===a?i=M[a]===-1&&D[a]===-1?0:M[a]>=0&&D[a]>=0?1:3:l[y]===a&&M[a]>=0&&D[a]>=0&&M[y]>=0&&D[y]>=0&&F[D[a]]===F[M[y]]&&F[M[a]]===F[D[y]]&&(i=2);for(let N=a;I[N]=i,N=l[N],N!==a;);}}const d=new Float64Array(p*11),t=new Float64Array(p*11),r=new Float64Array(p*u*4),f=(c,m,q,a,i,y)=>{d[c]+=y*m*m,d[c+1]+=y*q*q,d[c+2]+=y*a*a,d[c+3]+=y*m*q,d[c+4]+=y*m*a,d[c+5]+=y*q*a,d[c+6]+=y*m*i,d[c+7]+=y*q*i,d[c+8]+=y*a*i,d[c+9]+=y*i*i,d[c+10]+=y};for(let c=0;c<v.length;c+=3){const m=v[c],q=v[c+1],a=v[c+2],i=e[m*3],y=e[m*3+1],N=e[m*3+2],j=e[q*3]-i,T=e[q*3+1]-y,B=e[q*3+2]-N,C=e[a*3]-i,G=e[a*3+1]-y,Q=e[a*3+2]-N;let J=T*Q-B*G,Y=B*C-j*Q,K=j*G-T*C;const s=Math.sqrt(J*J+Y*Y+K*K);if(s<1e-14)continue;J/=s,Y/=s,K/=s;const x=s/2,g=-(J*i+Y*y+K*N);for(const $ of[m,q,a])f(F[$]*11,J,Y,K,g,x);for(let $=0;$<3;$++){const V=v[c+$],ne=v[c+A[$]],de=v[c+A[A[$]]];if(M[V]!==ne&&!(M[V]===-2&&D[ne]===-2)||M[V]===-1)continue;const oe=e[ne*3]-e[V*3],ce=e[ne*3+1]-e[V*3+1],pe=e[ne*3+2]-e[V*3+2],he=oe*oe+ce*ce+pe*pe;if(he<1e-14)continue;let fe=e[de*3]-e[V*3],ee=e[de*3+1]-e[V*3+1],le=e[de*3+2]-e[V*3+2];const xe=(fe*oe+ee*ce+le*pe)/he;fe-=xe*oe,ee-=xe*ce,le-=xe*pe;const ve=Math.sqrt(fe*fe+ee*ee+le*le);if(ve<1e-9)continue;fe/=ve,ee/=ve,le/=ve;const ye=-(fe*e[V*3]+ee*e[V*3+1]+le*e[V*3+2]),be=he*(I[V]===2&&I[ne]===2?.5:3);f(F[V]*11,fe,ee,le,ye,be),f(F[ne]*11,fe,ee,le,ye,be)}const S=j*j+T*T+B*B,L=j*C+T*G+B*Q,E=C*C+G*G+Q*Q,te=S*E-L*L,se=te>1e-20?1/te:0,ue=(E*j-L*C)*se,me=(E*T-L*G)*se,ae=(E*B-L*Q)*se,ie=(S*C-L*j)*se,re=(S*G-L*T)*se,Z=(S*Q-L*B)*se;for(const $ of[m,q,a])t[$*11+10]+=x;for(let $=0;$<u;$++){const V=k[m*u+$],ne=k[q*u+$]-V,de=k[a*u+$]-V,oe=ue*ne+ie*de,ce=me*ne+re*de,pe=ae*ne+Z*de,he=V-oe*i-ce*y-pe*N;for(const fe of[m,q,a]){const ee=fe*11,le=(fe*u+$)*4;t[ee]+=x*oe*oe,t[ee+1]+=x*ce*ce,t[ee+2]+=x*pe*pe,t[ee+3]+=x*oe*ce,t[ee+4]+=x*oe*pe,t[ee+5]+=x*ce*pe,t[ee+6]+=x*oe*he,t[ee+7]+=x*ce*he,t[ee+8]+=x*pe*he,t[ee+9]+=x*he*he,r[le]+=x*oe,r[le+1]+=x*ce,r[le+2]+=x*pe,r[le+3]+=x*he}}}const h=(c,m,q,a,i)=>c[m]*q*q+c[m+1]*a*a+c[m+2]*i*i+2*(c[m+3]*q*a+c[m+4]*q*i+c[m+5]*a*i+c[m+6]*q+c[m+7]*a+c[m+8]*i)+c[m+9];let R=0;const z=(c,m)=>{const q=e[m*3],a=e[m*3+1],i=e[m*3+2],y=c*11,N=t[y+10];let j=h(t,y,q,a,i);for(let T=0;T<u;T++){const B=k[m*u+T],C=(c*u+T)*4;j+=B*(B*N-2*(r[C]*q+r[C+1]*a+r[C+2]*i+r[C+3]))}return Math.abs(j)/Math.max(N,R)},X=(c,m)=>{const q=F[c]*11;return Math.abs(h(d,q,e[m*3],e[m*3+1],e[m*3+2]))/(d[q+10]||1)+z(c,m)},O=(c,m)=>M[c]===m?D[l[c]]:M[l[c]],U=[[1,1,1,1],[0,1,0,0],[0,0,1,0],[0,0,0,0]],H=new Uint32Array(p),_=new Uint8Array(p),W=new Uint32Array(p+1);for(const c of w){const m=c*c;R=4*c*c;for(let q=0;q<40;q++){const a=v.length/3;let i=0;const y=new Uint32Array(v.length),N=new Uint32Array(v.length),j=new Float32Array(v.length);for(let s=0;s<v.length;s+=3)for(let x=0;x<3;x++){const g=v[s+x],S=v[s+A[x]],L=F[g],E=F[S];if(L===E||P[g]!==P[S])continue;const te=I[g],se=I[S],ue=U[te][se],me=U[se][te];if(!ue&&!me)continue;if(te===se&&(te===1||te===2)){if(M[g]!==S||te===2&&E>L)continue}else if(E>L&&!(te===1&&se===1)&&(!(te===3||se===3||te!==se)||M[g]!==S&&M[g]!==-2))continue;let ae=1e9,ie=1e9;if(ue&&(ae=X(g,S),te===2)){const re=l[g],Z=O(g,S);Z<0||P[re]!==P[Z]?ae=1e9:ae+=z(re,Z)}if(me&&(ie=X(S,g),se===2)){const re=l[S],Z=O(S,g);Z<0||P[re]!==P[Z]?ie=1e9:ie+=z(re,Z)}Math.min(ae,ie)>m||(ae<=ie?(y[i]=g,N[i]=S,j[i++]=ae):(y[i]=S,N[i]=g,j[i++]=ie))}if(!i)break;const T=new Uint32Array(j.buffer),B=new Uint32Array(4097),C=new Uint32Array(i);for(let s=0;s<i;s++)B[(T[s]>>>20)+1]++;for(let s=0;s<4096;s++)B[s+1]+=B[s];for(let s=0;s<i;s++)C[B[T[s]>>>20]++]=s;W.fill(0);for(let s=0;s<v.length;s++)W[F[v[s]]+1]++;for(let s=0;s<p;s++)W[s+1]+=W[s];const G=new Uint32Array(v.length),Q=W.slice();for(let s=0;s<v.length;s++)G[Q[F[v[s]]]++]=s-s%3;for(let s=0;s<p;s++)H[s]=s;_.fill(0);let J=0;for(let s=0;s<i;s++){const x=y[C[s]],g=N[C[s]],S=F[x],L=F[g];if(_[S]||_[L])continue;const E=e[S*3],te=e[S*3+1],se=e[S*3+2],ue=e[L*3],me=e[L*3+1],ae=e[L*3+2];let ie=!1;for(let Z=W[S];Z<W[S+1]&&!ie;Z++){const $=G[Z],V=F[H[v[$]]],ne=F[H[v[$+1]]],de=F[H[v[$+2]]],oe=V===S?ne:ne===S?de:V,ce=V===S?de:ne===S?V:ne;if(oe===L||ce===L||oe===ce)continue;const pe=e[oe*3],he=e[oe*3+1],fe=e[oe*3+2],ee=e[ce*3]-pe,le=e[ce*3+1]-he,xe=e[ce*3+2]-fe,ve=E-pe,ye=te-he,be=se-fe,Ae=ue-pe,Se=me-he,Te=ae-fe,we=le*be-xe*ye,ge=xe*ve-ee*be,ze=ee*ye-le*ve,ke=le*Te-xe*Se,Pe=xe*Ae-ee*Te,qe=ee*Se-le*Ae;we*ke+ge*Pe+ze*qe<=.25*Math.sqrt((we*we+ge*ge+ze*ze)*(ke*ke+Pe*Pe+qe*qe))&&(ie=!0)}if(ie)continue;const re=(Z,$)=>{for(let V=0;V<11;V++)t[$*11+V]+=t[Z*11+V];for(let V=0;V<u*4;V++)r[$*u*4+V]+=r[Z*u*4+V];H[Z]=$};if(I[x]===2){const Z=l[x],$=O(x,g);if($<0)continue;re(x,g),re(Z,$)}else re(x,g);for(let Z=0;Z<11;Z++)d[L*11+Z]+=d[S*11+Z];_[S]=_[L]=1,J++}if(!J)break;const Y=new Uint32Array(v.length);let K=0;for(let s=0;s<v.length;s+=3){const x=H[v[s]],g=H[v[s+1]],S=H[v[s+2]];F[x]===F[g]||F[g]===F[S]||F[x]===F[S]||(Y[K]=x,Y[K+1]=g,Y[K+2]=S,K+=3)}v=Y.slice(0,K);for(const s of[M,D]){const x=s.slice();for(let g=0;g<p;g++){const S=x[g];if(S<0)continue;const L=H[S];s[g]=L===g?x[S]>=0?H[x[S]]:-1:L}}if(J<a*.004)break}b.push(p<65536?Uint16Array.from(v):v.slice())}return b}function thinJob(o,e){if(o.ribbon){const{P:p,N:A,T:b}=o,v=[],F=.0048**2;if(b.length%6)return[b.slice()];for(let l=0;l<b.length;){const M=Math.min(b[l],b[l+1]),D=b[l]!==M;let I=M;for(;l<b.length&&Math.min(b[l],b[l+1])===I;){if(b[l+2]!==I+2||b[l+5]!==I+2||b[l]!==I+Number(D)||b[l+1]!==I+ +!D||b[l+3]!==I+(D?3:1)||b[l+4]!==I+(D?1:3))return[b.slice()];l+=6,I+=2}const d=(t,r)=>{let f=F,h=-1;for(let R=t+2;R<r;R+=2){const z=(R-t)/(r-t);let X=0;for(let O=0;O<6;O++){const U=p[3*R+O]-(p[3*t+O]*(1-z)+p[3*r+O]*z),H=A[3*R+O]-(A[3*t+O]*(1-z)+A[3*r+O]*z);X+=U*U+16e-6*H*H}X>f&&(h=R,f=X)}h>=0?(d(t,h),d(h,r)):D?v.push(t+1,t,r,r+1,t+1,r):v.push(t,t+1,r,t+1,r+1,r)};d(M,I)}return[Uint16Array.from(v)]}if(o.drop){const[p,A=1e9]=[].concat(o.drop),b=o.P,v=b.length/3,F=new Map,l=new Uint32Array(v),M=t=>{for(;l[t]!==t;)t=l[t]=l[l[t]];return t};for(let t=0;t<v;t++){const r=Math.round(b[t*3]*4096)+","+Math.round(b[t*3+1]*4096)+","+Math.round(b[t*3+2]*4096),f=F.get(r);f===void 0?F.set(r,l[t]=t):l[t]=f}for(let t=0;t<o.T.length;t+=3){const r=M(o.T[t]);l[M(o.T[t+1])]=r,l[M(o.T[t+2])]=r}const D=new Float32Array(v*3).fill(1e9),I=new Float32Array(v*3).fill(-1e9);for(let t=0;t<v;t++){const r=M(t)*3;for(let f=0;f<3;f++){const h=b[t*3+f];h<D[r+f]&&(D[r+f]=h),h>I[r+f]&&(I[r+f]=h)}}const d=[];for(let t=0;t<o.T.length;t+=3){const r=M(o.T[t])*3;(Math.max(I[r]-D[r],I[r+1]-D[r+1],I[r+2]-D[r+2])>=p||I[r+2]>A)&&d.push(o.T[t],o.T[t+1],o.T[t+2])}o.T=Uint32Array.from(d)}if(o.cols){const p=o.P.length/3,A=o.cols.length/p,b=3+A,v=new Float32Array(p*b);for(let F=0;F<p;F++){for(let l=0;l<3;l++)v[F*b+l]=o.N[F*3+l]*o.norm;for(let l=0;l<A;l++)v[F*b+3+l]=o.cols[F*A+l]}return e({P:o.P,T:o.T,A:v,K:b,tag:o.tag,E:o.E})}const n=o.P.length/3,k=o.mor?o.morn?16:12:9,u=new Float32Array(n*k),P=new Uint32Array(n),w=o.norm;for(let p=0;p<n;p++){const A=p*k,b=o.bone[p*4+3],v=b>35&&b<39,F=b===11||b===12,l=o.bone[p*4],M=o.bone[p*4+1],D=v?1:o.bone[p*4+2]/24,I=v?.03:F?.25:.05;for(let t=0;t<3;t++)u[A+t]=o.N[p*3+t]*w;u[A+3]=o.aux[p*3]*I,u[A+4]=o.aux[p*3+1]*I,u[A+5]=o.aux[p*3+2]*w;const d=(t,r)=>{t?((t===3||t===4||t>6)&&(u[A+7]+=r*.08),u[A+8]+=(t&1?1:-1)*r*.08):u[A+6]+=r*.08};if(v?u[A+6]=M/255*.0508:(d(l,D),D<1&&d(M,1-D)),k>9)for(let t=0;t<3;t++)u[A+9+t]=o.mor[p*4+t]*(o.morn?.8:1);if(k>12){for(let t=0;t<3;t++)u[A+12+t]=o.morn[p*4+t]*w*.7;u[A+15]=o.morn[p*4+3]*w*.7}P[p]=b*8+(o.mor?Math.max(0,Math.round(o.mor[p*4+3]*2))%8:0)}return e({P:o.P,T:o.T,A:u,K:k,tag:P,E:o.E})}const LIGHT_TILES={"st-house":0,polo:4,blazer:8,shirt:9,kurta:10,kurtaLow:10,"st-pull":11,trousers:12,"st-tie":14,tie:14,lapelM:15};function lightJob(o,e){if(e.T.length<192||o.startsWith("glasses"))return null;const n=/^(hair|locks|fine)/.test(o),k=/^head/.test(o)?.0053:/^(arms|hands)/.test(o)?.009:/^(derby|trainers|bag)/.test(o)?.007:o==="pack-trim"?.0025:n?.009:.0117;return{P:e.P,N:e.N,T:e.T,bone:e.bone,aux:e.aux,mor:n?null:e.mor||null,morn:n?null:e.morn||null,norm:.006,E:[k],ribbon:o.startsWith("locks*")}}function lightPart(o,e,n){const{P:k,N:u,aux:P,bone:w,mor:p}=e,A=new Int32Array(k.length/3).fill(-1),b=[],v=new Uint16Array(n.length),F=(LIGHT_TILES[o]??-1)+1;for(let M=0;M<n.length;M++){const D=n[M];if(A[D]===-1){if(b.length>=65535)return null;A[D]=b.length,b.push(D)}v[M]=A[D]}const l=new Float32Array(b.length*16);for(let M=0;M<b.length;M++){const D=b[M],I=M*16,d=3*D,t=4*D;for(let r=0;r<3;r++)l[I+r]=k[d+r],l[I+4+r]=u[d+r],l[I+8+r]=P[d+r];if(l[I+3]=w[t+3]*32+F,l[I+7]=w[t]+16*w[t+1],l[I+11]=w[t+2],p)for(let r=0;r<4;r++)l[I+12+r]=p[t+r]}return{rows:l,ix:v,count:b.length}}function unpackPeople(o,e=Math.PI*2){const{h:n,d:k}=o,u=k.length,P=new Uint8Array(u);for(let d=0;d<u;d++){const t=k.charCodeAt(d);P[d]=t-35-(t>92?1:0)}const w={};let p=0;for(const d in n.len)w[d]=p,p+=n.len[d];const A=d=>{const t=P[w[d]++];return t<224?t:t<255?(t-224<<8)+P[w[d]++]:(w[d]+=2,(P[w[d]-2]<<8)+P[w[d]-1])},b=d=>{const t=A(d);return t&1?-(t+1)/2:t/2},v=n.R,F={},l=(d,t,r)=>{const f=new Float32Array(r*3);for(let h=0;h<t.length;h+=3){const R=t[h]*3,z=t[h+1]*3,X=t[h+2]*3,O=d[z]-d[R],U=d[z+1]-d[R+1],H=d[z+2]-d[R+2],_=d[X]-d[R],W=d[X+1]-d[R+1],c=d[X+2]-d[R+2],m=U*c-H*W,q=H*_-O*c,a=O*W-U*_;for(const i of[R,z,X])f[i]+=m,f[i+1]+=q,f[i+2]+=a}for(let h=0;h<f.length;h+=3){const R=Math.hypot(f[h],f[h+1],f[h+2])||1;f[h]/=R,f[h+1]/=R,f[h+2]/=R}return f};function M(d){const t=d.v,r=d.t,f=new Uint16Array(r*3),h=new Int32Array(t*3),R=new Map;let z=0,X=0;const O=(s,x,g,S)=>{const L=A("idx");return L===0?(h[z*3]=x,h[z*3+1]=g,h[z*3+2]=S,z++):L===1&&s?-1:z-L+s},U=(s,x)=>s*65536+x,H=[];for(;X<r;){const s=O(0,z-1,-1,-1),x=O(0,z-1,-1,-1),g=O(0,z-1,-1,-1);for(f.set([s,x,g],X++*3),R.set(U(s,x),g),R.set(U(x,g),s),R.set(U(g,s),x),H.push(x,s,g,x,s,g);H.length;){const S=H.pop(),L=H.pop();if(R.has(U(L,S)))continue;const E=O(1,L,S,R.get(U(S,L)));E<0||(f.set([L,S,E],X++*3),R.set(U(L,S),E),R.set(U(S,E),L),R.set(U(E,L),S),H.push(L,E,E,S))}}const _=(s,x)=>{const g=new Int32Array(t);for(let S=0;S<t;S++){const L=h[S*3],E=h[S*3+1],te=h[S*3+2];g[S]=b(s)+(te>=0?g[L]+g[E]-g[te]:L>=0?g[L]:0)}return g},W=s=>{const x=_(s),g=_(s),S=_(s),L=new Float32Array(t*3);for(let E=0;E<t;E++)L[E*3]=x[E]*n.step,L[E*3+1]=g[E]*n.step,L[E*3+2]=S[E]*n.step;return L},c=W("pos"),m=l(c,f,t);for(let s=0;s<3;s++)for(let x=0;x<t;x++)m[x*3+s]+=b("nor")/16;const q=_("ao"),a=_("skin"),i=_("skin"),y=_("skin"),N=_("reg"),j=d.x?_("x"):null,T=d.x?_("x"):null,B=24/(d.kq||24),C=new(d.kq?Float32Array:Uint8Array)(t*4),G=new Float32Array(t*3);for(let s=0;s<t;s++)C[s*4]=a[s],C[s*4+1]=i[s],C[s*4+2]=y[s]*B,C[s*4+3]=N[s],G[s*3]=j?j[s]/500:0,G[s*3+1]=T?T[s]/500:0,G[s*3+2]=q[s]/40;const Q={P:c,N:m,T:f,bone:C,aux:G,V:t};if(d.g){const s=W("mor"),x=Q.mor=new Float32Array(t*4);for(let g=0;g<t;g++)x[g*4]=s[g*3],x[g*4+1]=s[g*3+1],x[g*4+2]=s[g*3+2],x[g*4+3]=3}if(!d.heads){F[d.n]=Q;return}const J=[c];for(let s=1;s<d.heads.length;s++){const x=W("pos");for(let g=0;g<x.length;g++)x[g]+=c[g];J.push(x)}const Y=[];for(let s=0;s<t;s++)Y.push(b("mor"));const K=new Float32Array(t*4);for(let s=0;s<3;s++)for(let x=0;x<t;x++)K[x*4+s]=b("mor")*n.step;for(let s=0;s<t;s++)K[s*4+3]=Y[s];d.heads.forEach((s,x)=>{F["head-"+s]=D({P:J[x],N:l(J[x],f,t),T:f,bone:C,aux:G,mor:K,V:t},d.eyes[s])})}function D(d,t){const h=[],R=[],z=[],X=[],O=d.V;for(let m=0;m<2;m++){const q=t.slice(m*4,m*4+4),a=O+h.length/3;for(let i=0;i<=6;i++)for(let y=0;y<14;y++){const N=i/6*1.35,j=y/14*e,T=Math.sin(N)*Math.cos(j),B=Math.sin(N)*Math.sin(j),C=Math.cos(N);h.push(q[0]+T*q[3],q[1]+B*q[3],q[2]+C*q[3]),R.push(T,B,C),X.push(T,B,1)}for(let i=0;i<6;i++)for(let y=0;y<14;y++){const N=a+i*14+y,j=a+i*14+(y+1)%14;z.push(N,N+14,j,j,N+14,j+14)}}const U=O+h.length/3,H=(m,q,a)=>{const i=new m(q.length+a.length);return i.set(q),i.set(a,q.length),i},_=h.length/3,W=new Uint8Array(_*4),c=new Float32Array(_*4);for(let m=0;m<_;m++)W[m*4+2]=24,W[m*4+3]=v.EYE;return{P:H(Float32Array,d.P,h),N:H(Float32Array,d.N,R),T:H(Uint16Array,d.T,z),bone:H(Uint8Array,d.bone,W),aux:H(Float32Array,d.aux,X),mor:H(Float32Array,d.mor,c),V:U,eye:t}}const I=()=>{const d=F.glasses,t=F["head-boy"].eye;for(const r of["boy","girl","man","woman","lady"]){const f=F["head-"+r].eye,h=new Float32Array(d.P),R=f[4]/t[4];for(let z=0;z<h.length;z+=3)h[z]*=.4+.6*R,h[z+1]+=f[1]-t[1],h[z+2]+=f[2]+f[3]-t[2]-t[3];F["glasses-"+r]=Object.assign({},d,{P:h})}return delete F.glasses,{out:F,R:v}};return{list:n.m,piece:M,finish:I,out:F}}const lowKurta=(o,e="kurtaLow")=>{const n=CREW.pieces[o],k=new THREE.BufferGeometry,u=n.attributes.position.array,P=n.attributes.bone.array,w=n.index.array,p=[];for(const A in n.attributes)k.setAttribute(A,n.attributes[A]);for(let A=0;A<w.length;A+=3){let b=!0;for(let v=0;v<3;v++){const F=w[A+v];(P[F*4+3]!==2||u[F*3+1]>.9||P[F*4]>4.5)&&(b=!1)}b&&p.push(w[A],w[A+1],w[A+2])}k.setIndex(new THREE.BufferAttribute(u.length/3>65535?new Uint32Array(p):new Uint16Array(p),1)),CREW.pieces[e]=k},NECK_E=[.0683,.0847,.1042,.1168,.1269,.1278,.1156,.1059,.1023,.1011,.0983,.0916,.0808],NECK_N=[.0683,.0742,.0792,.0834,.0867,.089,.0905,.0911,.0908,.0897,.0876,.0846,.0808],NECK_Y=[.0013,.0083,.0164,.0207,.0228,.0212,.0129,.0084,.0078,.0092,.0088,.0052,.003],neckOf=o=>{const e=CREW.pieces[o],n=e.attributes.position.array,k=e.attributes.bone.array,u=(P,w)=>{const p=clamp((w+.058)/.01,0,11.999),A=Math.floor(p);return P[A]+(P[A+1]-P[A])*(p-A)};for(let P=0;P<n.length;P+=3){if(k[P/3*4+3]!==5||n[P+1]<1.37||n[P+2]<-.058||n[P+2]>.062)continue;const w=n[P+2],p=Math.abs(n[P]),A=u(NECK_E,w),b=u(NECK_N,w);if(p<A-.006||p>.141)continue;const v=clamp((p-A)/(.141-A),0,1);n[P]=Math.sign(n[P])*(b+v*(.141-b)),n[P+1]+=(u(NECK_Y,w)+.004)*(1-v)}},keepPieces=o=>{CREW.pieces=CREW.pieces||{};for(const e in o){const n=o[e];n.eye&&((CREW.eyes||(CREW.eyes={}))[e]=n.eye);const k=CREW.pieces[e]=new THREE.BufferGeometry;if(k.setAttribute("position",new THREE.BufferAttribute(n.P,3)),k.setAttribute("normal",new THREE.BufferAttribute(n.N,3)),k.setAttribute("bone",new THREE.BufferAttribute(n.bone,4)),k.setAttribute("aux",new THREE.BufferAttribute(n.aux,3)),n.mor&&k.setAttribute("mor",new THREE.BufferAttribute(n.mor,4)),k.setIndex(new THREE.BufferAttribute(n.T,1)),e==="trousers"){const u=atob(HEM_ROWS);if(u.length*3===n.aux.length)for(let P=0;P<u.length;P++)n.aux[P*3+1]=(u.charCodeAt(P)<<24>>24)/127}e==="kurta"&&(neckOf(e),lowKurta(e))}if(o.soles){const e=CREW.pieces.shod=joinPieces(["shoes","soles"]);e.deleteAttribute("mor"),e.deleteAttribute("row")}};function schoolMaterial(o,e,n,k,u){const P=THREE,w=new P.MeshStandardMaterial({color:16777215,metalness:0,roughness:.88,envMapIntensity:.24,side:P.DoubleSide});w.defines.CREWW="60.",hairDefs(w);const p=`
  uniform highp sampler2D shapeTable;
  uniform highp sampler2D pupilRows;
  float pupilRow;${PHONE?`
  bool battingP;`:""}
  uniform sampler2D pupilT;
  varying vec4 outfitUV, pC, pF, pShape;
  varying vec3 shadeHair;
  varying vec4 pShirt;
  varying vec4 pTrim;
  varying vec3 pShine;
  vec4 getP(int at){return texelFetch(pupilT,ivec2(at,int(pupilRow+.5)),0);}
  float bitP(float a,float b){return mod(floor(a/b+.001),2.);}
  #define cw(i) getP(int(i))
  #define TWISTT 52.
  #define BODYT 49.
  #define SWAYT 51.
  ${SWAY_GLSL}
  ${KURTA_GLSL.replace(/\bcrewT\b/g,"pupilT")}
  float crewReg;
  ${BUILD_GLSL.slice(BUILD_GLSL.indexOf("void crewNeck"))}
  ${TWIST_GLSL}
  ${BUILD_GLSL.split("/* a hem")[0]}${PHONE?`
  const float crewHung=0.,crewLay=0.;
  ${LAP_GLSL}`:""}
  // A hanging panel follows the lifted leg without twisting around it.
  // Work in the frame at the hips, including the turn of the spine.
  vec3 pupilSpin(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
  void pupilHang(float side,vec3 vert,vec3 axis,vec3 p,vec3 n,mat3 root,vec3 fr,float scale,
                 out vec3 world,out vec3 normalH,out float angle){
    vec3 up=root[1],x=root[0],l=normalize(axis);
    float wide=dot(l,x);
    l-=x*wide*.80*smoothstep(.30,.60,abs(wide));
    angle=atan(-dot(l,fr),dot(l,up));
    vec3 hip=vec3(side*.085,.84,0.),v=p-hip,t=normalize(l);
    if(v.z>0.)v.z*=1.-.36*smoothstep(.5,1.2,angle)*smoothstep(.86,.56,p.y);
    vec3 w=cross(up,t);
    float k=1./max(.15,1.+dot(up,t));
    v=root*v;
    world=vert+(v+cross(w,v)+cross(w,cross(w,v))*k)*scale;
    v=root*n;
    normalH=(v+cross(w,v)+cross(w,cross(w,v))*k)*scale;
  }
  void poseP(float i, vec3 p,vec3 n,out vec3 o,out vec3 m){
    crewUntwist(i,p,n);
    int j=int(i+.5)*3; vec4 x=getP(j),y=getP(j+1),z=getP(j+2);
    float s=mod(i,2.)<.5?1.:-1.;
    vec3 J=i<.5?vec3(0.,.84,0.):i<2.5?vec3(s*.085,.84,0.):i<4.5?vec3(s*.085,.45,0.):i<6.5?vec3(s*.165,1.365,0.):vec3(s*.165,1.085,0.);
    vec4 a=vec4(.88*(p-J),1.);
    ${PHONE?`if(battingP&&i<.5&&p.y<1.28){
      // The shirt follows the same hip, spine and chest weights as the full
      // player. Work in the chest frame so the knees stay under the hem.
      vec4 q=getP(38);
      vec3 spine=p-vec3(0.,1.,0.);
      vec3 hip=pupilSpin(q,p-vec3(0.,.90,0.))-vec3(0.,.10,0.);
      float lower=smoothstep(.93,1.08,p.y),upper=smoothstep(1.08,1.28,p.y);
      vec3 bend=pupilSpin(q,mix(hip,spine,lower));
      a.xyz=.88*(mix(bend,spine,upper)+vec3(0.,.16,0.));
      n=mix(pupilSpin(q,mix(pupilSpin(q,n),n,lower)),n,upper);
    }else `:""}if(i<.5&&p.y<1.25){
      vec4 rb=getP(38);float w=1.-smoothstep(.93,1.25,p.y);
      vec4 u=normalize(vec4(rb.xyz*w,1.-w+rb.w*w));
      vec3 b=a.xyz;
      a.xyz+=2.*cross(u.xyz,cross(u.xyz,b)+u.w*b);
      n+=2.*cross(u.xyz,cross(u.xyz,n)+u.w*n);
    }
    o=vec3(dot(a,x),dot(a,y),dot(a,z));m=vec3(dot(n,x.xyz),dot(n,y.xyz),dot(n,z.xyz));
  }
  vec4 pageUV(float t,vec3 p,vec3 color){
    vec3 dim=vec3(.23,.77,1.53);
    if(t==0.||t==4.){
      if(t==4.)dim=vec3(.23,.69,1.515);
      t+=color.b>.32?0.:color.g>.25?(color.r>.42?2.:1.):3.;
    }else if(t==8.)dim=vec3(.23,.73,1.51);
    else if(t==9.)dim=vec3(.23,.82,1.53);
    else if(t==10.)dim=vec3(.23,.43,1.53);
    else if(t==11.)dim=vec3(.23,.78,1.53);
    else if(t==12.||t==13.)dim=vec3(.2,-.03,1.04);
    else if(t==14.)dim=vec3(.105,.94,1.48);
    else if(t==15.)dim=vec3(.18,.95,1.50);
    return vec4(p.x/dim.x,(p.y-dim.y)/(dim.z-dim.y),t,p.z);
  }
 `,A=`
  int key=int(position.x);
  int vtx=key&65535;
  ivec2 src=ivec2((vtx&255)*4,vtx>>8);
  vec4 baseP=texelFetch(shapeTable,src,0),baseN=texelFetch(shapeTable,src+ivec2(1,0),0);
  vec4 auxP=texelFetch(shapeTable,src+ivec2(2,0),0),pupilMorph=texelFetch(shapeTable,src+ivec2(3,0),0);
  pupilRow=floor(texelFetch(pupilRows,ivec2(gl_InstanceID,key>>16),0).r*255.+.5);
  vec4 pupilBone=vec4(mod(baseN.w,16.),floor(baseN.w/16.),auxP.w,floor(baseP.w/32.));
  float tileIndex=mod(baseP.w,32.)-1.;
  vec3 pos=baseP.xyz,no=baseN.xyz,pupilAux=auxP.xyz,along=pupilMorph.xyz;
  vec4 shirt=getP(27),trim=getP(28),pants=getP(29),skinP=getP(30),hairP=getP(31),motion=getP(32),live=getP(33),look=getP(34);
  float r=pupilBone.w,f=shirt.w,formal=bitP(f,32.),house=1.-max(formal,bitP(f,64.)),young=bitP(f,524288.),red=bitP(f,2097152.),blue=bitP(f,4194304.),winter=red+blue;
  crewReg=r;${PHONE?`
  battingP=mod(look.y,2.)>.5;`:""}
  float weight=pupilBone.z/24.,arm=smoothstep(.30,.70,(pupilBone.x>4.5?weight:0.)+(pupilBone.y>4.5?1.-weight:0.));
  bool headed=r==10.||r==11.||r==12.||r==19.||r==20.||r==22.||r==24.||r==28.||r>=36.;
  if(pupilMorph.w>.5&&pupilMorph.w<1.5)pos+=pupilMorph.xyz*motion.z;
  else if(pupilMorph.w>1.5&&pupilMorph.w<2.5)pos+=pupilMorph.xyz*live.w;
  else if(pupilMorph.w>2.5&&r==1.){
    vec4 g=getP(baseP.x<0.?46:47);
    float w=mix(mix(mix(g.y,g.z,clamp((.012-pos.z)/.046,0.,1.)),g.x,smoothstep(.0122,.0155,pos.z)),g.w,step(.747,pos.y)*step(.0145,pos.z));
    pos+=w<0.?w*vec3((.6*pupilMorph.z-.7*pupilMorph.y)*sign(pos.x),.2*pupilMorph.y,0.):pupilMorph.xyz*w;
  }
  if(pupilBone.x>6.5&&pos.y<.895){
    vec4 q=getP(pos.x<0.?36:37);
    ${PHONE?`if(battingP){
      vec3 j=vec3(sign(baseP.x)*.165,.85,0.);
      float w=smoothstep(.890,.835,pos.y);
      pos=mix(pos,j+pupilSpin(q,pos-j),w);no=mix(no,pupilSpin(q,no),w);
    }else `:""}if(q.w<.9999){q=normalize(mix(vec4(0.,0.,0.,1.),q,smoothstep(.882,.830,pos.y)));
      vec3 j=vec3(sign(baseP.x)*.1527,.857,.002),dx=pos-j;
      pos+=2.*cross(q.xyz,cross(q.xyz,dx)+q.w*dx);no+=2.*cross(q.xyz,cross(q.xyz,no)+q.w*no);}
  }
  if(headed){
  if(pupilBone.w>10.5&&pupilBone.w<11.5||r==38.||r==42.){ // faces: the jaw opens (34.z), the brows move (34.w); heights and angles are read on the mean head
  float mo=look.z,bw=look.w,my=pupilAux.y*.22+1.445,mx=(pupilAux.x-.5)*3.5,am=abs(mx),li=1.4952-.018*mx*mx,ins=smoothstep(.36,.20,am);if(pupilAux.z<.02){my=baseP.y;ins=1.;}if(r==38.||r==42.){my=baseP.y;mx=atan(baseP.x,baseP.z-.012);am=abs(mx);li=1.4952-.018*mx*mx;ins=smoothstep(.36,.20,am);} /* the beard goes with the jaw */
  float w=mix(smoothstep(1.514,1.476,my),smoothstep(li+.0004,li-.0018,my),ins)*smoothstep(1.35,.70,am),an=mo*.125*w;vec2 d=vec2(pos.y-1.533,pos.z-.012);pos.yz=vec2(1.533,.012)+vec2(cos(an)*d.x-sin(an)*d.y,sin(an)*d.x+cos(an)*d.y);
  pos.y+=mo*.0018*ins*smoothstep(li-.0004,li+.0020,my)*smoothstep(1.513,1.503,my);
  float br=smoothstep(1.562,1.578,my)*smoothstep(1.628,1.592,my)*smoothstep(.85,.45,am);pos.y+=br*(bw>0.?bw*.0045:bw*.0034*max(0.,1.25-am*1.7));pos.x+=br*min(bw,0.)*.0018*sign(mx)*smoothstep(.5,.1,am); }
    if(r==11.){
      crewNeck(pos);
      if(getP(43).w>.0001)pos-=no*.0045*max(smoothstep(1.650,1.662,baseP.y),smoothstep(.010,-.030,baseP.z)*smoothstep(1.555,1.580,baseP.y));
    }
    if(r>=36.||r==19.){
      float volume=floor(getP(42).z/64.);
      if(volume>0.){
        float v=(volume-8.)*.0005;
        float blend=smoothstep(1.535,1.600,baseP.y);
        if(r==19.||r==41.)pos+=normalize(pos-vec3(0.,1.572,.006))*(v+.0008)*blend;
        else if(r<39.5&&r!=38.)pos+=no*v*blend;
      }
    }
${PHONE?`
    // In the same row as the portrait, bit zero says the student is batting.
    // Fit the locks under the helmet just as in the close-up shader.
    if(battingP){
      if(r==10.||r>=36.){
        vec3 d=(pos-vec3(0.,1.572,.006))/vec3(.0985,.111,.1175);
        d.y=max(d.y,0.);
        float scale=max(1.,length(d));
        pos.xz=mix(pos.xz,vec2(0.,.006)+(pos.xz-vec2(0.,.006))/scale,smoothstep(1.475,1.520,pos.y));
        if(pos.y>1.572)pos.y=1.572+(pos.y-1.572)/scale;
      }
      if(r==19.&&baseP.y>1.47)pos=vec3(0.,1.56,0.);
    }
`:""}
    // Every feature uses the same seed as the foreground character.
    float seed=motion.w;
    float ax=abs(pos.x),a1=fract(seed*7.31+.43)*2.-1.,a2=fract(seed*13.7+.11)*2.-1.,a3=fract(seed*23.9+.71)*2.-1.;
    if(r==11.){
      float ahead=smoothstep(.055,.09,pos.z),nose=ahead*exp(-ax*ax/.00016)*exp(-pow((pos.y-1.532)/.019,2.));
      pos.z+=nose*.0040*a1;pos.x*=1.+.16*a2*ahead*exp(-ax*ax/.0004)*exp(-pow((pos.y-1.526)/.009,2.));
      float cheek=ahead*exp(-pow((ax-.044)/.016,2.))*exp(-pow((pos.y-1.527)/.018,2.));pos+=vec3(sign(pos.x)*.0022,0.,.0030)*cheek*a3;
      float lips=ahead*exp(-ax*ax/.0009)*exp(-pow((pos.y-1.494)/.011,2.));pos.z+=lips*.0016*a2;pos.y+=lips*.0010*a1;
                float jaw=smoothstep(1.535,1.46,pos.y)*smoothstep(1.43,1.455,pos.y);
#define OWN(k) (2.*fract(sin(seed*k+2.17)*4375.85)-1.)
            float o1=OWN(91.7),o2=OWN(47.3),o3=OWN(133.1),o4=OWN(71.9),o5=OWN(211.3),o6=OWN(159.7),kf=smoothstep(-.005,.045,pos.z),in1=smoothstep(.080,.066,ax);o1=sign(o1)*pow(abs(o1),.75);o3=sign(o3)*pow(abs(o3),.75);
            pos.x*=1.+.125*max(o1,-.62)*jaw*in1; // narrow or broad lower face
            float cb=exp(-pow((ax-.056)/.017,2.)-pow((pos.y-1.536)/.016,2.))*kf;pos+=vec3(sign(pos.x)*.0046,0.,.0044)*cb*o2; // cheekbones
            float ck=exp(-pow((ax-.043)/.018,2.)-pow((pos.y-1.500)/.018,2.))*kf;pos+=vec3(sign(pos.x)*.0040,0.,.0060)*ck*o6; // full or flat cheeks
            float ch=exp(-ax*ax/.0011)*smoothstep(1.484,1.466,pos.y)*smoothstep(1.440,1.452,pos.y)*smoothstep(.02,.06,pos.z);pos.y-=.0105*o3*ch;pos.z+=.0060*o4*ch; // the chin
            float nz=smoothstep(.060,.088,pos.z),tip=nz*exp(-ax*ax/.00030-pow((pos.y-1.524)/.012,2.)),br=nz*exp(-ax*ax/.00007-pow((pos.y-1.547)/.012,2.));
            pos.y-=.0062*o5*tip;pos.z+=.0042*o4*tip+.0052*o2*br;pos.x*=1.+.26*o6*nz*exp(-ax*ax/.0004-pow((pos.y-1.523)/.008,2.)); // the nose: its length, its bridge, its width
            float lp=nz*exp(-ax*ax/.0008-pow((pos.y-1.4945)/.0085,2.));pos.y+=(pos.y-1.4953)*.36*max(o3,-.35)*lp;pos.x*=1.+.13*o5*lp;pos.z+=.0014*o3*lp; // the lips
    }
    float jawWidth=smoothstep(1.535,1.46,pos.y)*smoothstep(1.43,1.455,pos.y);
    pos.x*=1.+seed*.022+jawWidth*.045*a3;
    pos.y-=jawWidth*.0035*a1*smoothstep(.03,.09,pos.z);
    pos.z*=1.-seed*.018;
    float v=motion.w,a=2.*fract(sin(v*317.9+.71)*4375.85)-1.,b=2.*fract(sin(v*263.3+1.9)*4375.85)-1.;
    float u=smoothstep(1.440,1.500,pos.y);
    pos.x*=1.+.052*a*u;pos.y=1.452+(pos.y-1.452)*(1.+(-.030*a+.026*b)*u);pos.z*=1.+.030*b*u;
    float w=smoothstep(1.405,1.480,pos.y-.030*smoothstep(.055,-.01,pos.z));
    vec3 pivot=vec3(0.,1.452,0.);pos=mix(pos,pivot+(pos-pivot)*trim.w,w);
    vec3 p=pos-vec3(0.,1.475,.010);
    float x=motion.x*w,y=motion.y*w,t=look.x*w;
    mat2 roll=mat2(cos(t),sin(t),-sin(t),cos(t)),pitch=mat2(cos(y),sin(y),-sin(y),cos(y)),yaw=mat2(cos(x),-sin(x),sin(x),cos(x));
    p.xy=roll*p.xy;no.xy=roll*no.xy;p.yz=pitch*p.yz;no.yz=pitch*no.yz;p.xz=yaw*p.xz;no.xz=yaw*no.xz;
    pos=p+vec3(0.,1.475,.010);
    if(r>=36.){along.xy=roll*along.xy;along.yz=pitch*along.yz;along.xz=yaw*along.xz;}
    if(pupilMorph.w<0.){float k=-pupilMorph.w;vec2 sway=getP(42).xy*k*(.55+.45*k);
      pos.xz+=sway*.26;pos.y+=dot(sway,sway)*.12;
      pos.z+=(baseP.z>.02?1.:-1.)*max(pants.w-1.,0.)*.085*min(1.,k*2.);}
  }else{
    float y=baseP.y,ax=abs(baseP.x),bld=pants.w-1.,sx=baseP.x<0.?-1.:1.;
    // Use the original breathing, raised shoulder and lanyard tracks.
    if(y>.95&&y<1.50&&ax<.205){
      vec4 rise=getP(44),shoulder=getP(45);
      float chest=smoothstep(1.,1.22,y)*smoothstep(1.44,1.32,y);
      pos.z+=rise.z*.0075*chest*smoothstep(-.03,.07,baseP.z);
      pos.x*=1.+rise.z*.012*chest*(1.-arm);
      pos.y+=(sx<0.?shoulder.x:shoulder.y)*smoothstep(.05,.15,ax)*smoothstep(1.17,1.36,y)*(1.-arm);
    }
    if(r==15.||r==16.){
      vec2 swing=getP(48).xy;
      if(r==16.)pos.xz+=(1.43-y)*vec2(swing.x*.45,min(swing.y,.07));
      else{float t=smoothstep(1.40,1.02,y);vec2 a=t*t*vec2(.26,.36)*swing;
        pos.xz+=a;pos.y+=dot(a,a)*1.35;}
      pos.z+=bld*.09;
    }
    if(r==4.){
      if(formal>.5&&young<.5){
        // The unrolled hem in the original cut determines the ankle length.
        float y0=(pupilAux.y*.5+.5)*.32;
        y0=mix(y0,y,smoothstep(.28,.318,y0));
        float k=smoothstep(.66,.40,y0),s=smoothstep(.36,.25,y0),h=smoothstep(.06,.5,y0);
        vec2 q=vec2(pos.x*sx-.085,pos.z+.004),u=normalize(q+vec2(1.e-5));
        vec2 radii=vec2(mix(.053,.062,h),u.y>0.?mix(.060,.069,h):mix(.068,.076,h));
        vec2 ratio=abs(u)/radii;
        vec2 desired=u/pow(pow(ratio.x,2.2)+pow(ratio.y,2.2),1./2.2);
        q=mix(q*(1.-.07*k),desired,s);
        pos=vec3(sx*(.085+q.x),mix(pos.y,.32-(.32-y0)*.85,s),q.y-.004);
        no=normalize(mix(no,vec3(sx*u.x,0.,u.y),s*.85));
      }
      pos+=no*(.0015*smoothstep(.22,.14,y)-step(.5,winter)*.007*smoothstep(.77,.81,y));
      pos-=no*(bitP(f,8.)>.5?.022*smoothstep(.44,.53,y):0.);${PHONE?`
      // Draw the hidden waist inside the polo, including the flat upper
      // edge whose normal points up as the player crouches over the bat.
      if(battingP&&house>.5)pos.xz*=1.-.20*smoothstep(.79,.90,y);`:""}
    }
    if(r==2.&&bitP(f,8.)>.5&&y<.72&&y>.53&&ax>.12){
      pos.z-=sign(pupilAux.x)*.011*getP(57).x*smoothstep(.53,.62,y)*smoothstep(.72,.695,y)*smoothstep(.055,.0,abs(baseP.z));
    }
    if(r==3.&&young<.5&&(bitP(f,8.)>.5&&red<.5||red>.5&&blue<.5&&baseP.z<.03)){
      float height=clamp((pupilAux.y-.3)/.7,0.,1.);
      if(red>.5)height*=smoothstep(.03,-.01,baseP.z);
      pos.xz-=normalize(baseP.xz+vec2(1.e-5,.006))*(.031*height+.004);
      pos.y+=.004*(1.-height)+.024*height*smoothstep(.02,.045,baseP.z);
      pupilAux.z=max(pupilAux.z,.8);
    }
    if(red*blue>.5&&(r==6.||r==32.))pos.xz=mix(pos.xz,vec2(0.,.006)+(pos.xz-vec2(0.,.006))*.82,smoothstep(1.368,1.425,y));
    if(r==6.&&pupilAux.x<.5&&y<1.04&&pupilBone.x<4.5&&red>.5&&blue<.5){
      float k=smoothstep(1.04,.84,y);
      pos.xz+=normalize(baseP.xz-vec2(0.,.018)+vec2(.00001))*.028*k;
      pos.y-=.058*k;
    }
    if(tileIndex==10.&&y<.92&&red>.5)pos.xz=vec2(0.,.012)+(pos.xz-vec2(0.,.012))*mix(.84,1.,smoothstep(.81,.71,y));
    if(r==1.){
      pos+=no*min(bld,0.)*.05*step(y,1.30);
      pos.xz+=(vec2(sx*.1483,.0031)-pos.xz)*.34*smoothstep(1.158,1.180,y)*step(y,1.30);
      if(formal+young>.5)pos.xz+=(vec2(sx*.1527,.0026)-pos.xz)*.20*smoothstep(.871,.880,y);
    }else if(r!=13.&&r!=14.){
      float aw=(r==2.||r==6.||r==5.&&blue>.5)?arm:0.;
      float expand=bld<0.?bld*(1.-aw):min(bld,.06+(bld-.06)*.4)*(1.-arm*smoothstep(1.36,.95,y)*.95);
      vec3 outN=no;
      if(r==4.)outN*=smoothstep(.2,.3,y);
      if((r==5.||r==6.)&&arm<.5){
        vec2 d=normalize(baseP.xz-vec2(0.,.018)+vec2(1.e-5));
        outN=mix(vec3(d.x,0.,d.y),no,r==5.?smoothstep(1.,1.1,y):smoothstep(.85,.95,y));
        pos.xz+=d*(r==5.?.006*smoothstep(1.05,.99,y):.007*smoothstep(.87,.80,y)*(1.-smoothstep(0.,.3,arm)));
      }
      pos+=outN*expand*.09;
    }
    if(r!=13.&&r!=14.){crewSway(r,pupilAux.xy,pos);crewBuild(pos,arm);}
    if(r==13.||r==14.){
      vec4 toe=getP(39);
      float toeAngle=(baseP.x<0.?toe.x:toe.y)*smoothstep(.096,.136,baseP.z);
      if(toeAngle>0.){
        mat2 hinge=mat2(cos(toeAngle),-sin(toeAngle),sin(toeAngle),cos(toeAngle));
        pos.yz=vec2(.022,.116)+hinge*(pos.yz-vec2(.022,.116));no.yz=hinge*no.yz;
      }
      float tilt=baseP.x<0.?toe.z:toe.w;
      if(tilt!=0.){
        mat2 heel=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
        vec2 heelAt=vec2(sx*.085,.075);
        pos.xy=heelAt+heel*(pos.xy-heelAt);no.xy=heel*no.xy;
      }
      float x=pos.x<0.?live.y:live.z;mat2 bend=mat2(cos(x),sin(x),-sin(x),cos(x));
      pos.yz=vec2(.075,0.)+bend*(pos.yz-vec2(.075,0.));no.yz=bend*no.yz;
    }
  }
  // Blend the two thighs symmetrically at the waistband. A seam on
  // the centreline cannot follow just one moving leg.
  vec3 joints=vec3(pupilBone.x,pupilBone.y,pupilBone.x+2.);
  vec3 weights=vec3(weight,1.-weight,0.);
  if(weight>.998)weights=vec3(1.,0.,0.);
  if(pupilBone.x>4.5&&pupilBone.x<6.5&&pupilBone.y<.5&&pupilBone.z<23.95&&baseP.y<1.18){
    weights.z=(1.-smoothstep(.985,1.18,baseP.y))*weight;
    weights.x-=weights.z;
  }
  if(r==4.&&baseP.y>.6){
    float own=pupilBone.x>.5?pupilBone.x:pupilBone.y;
    if(own>2.5)own-=2.;
    if(own<.5||own>2.5)own=baseP.x<0.?1.:2.;
    float x=abs(baseP.x),u=smoothstep(.0,.11,x),height=.735+.115*u,w=.110-.030*u;
    float legs=1.-smoothstep(height-w,height+w,baseP.y);
    float side=.5+.5*max(smoothstep(.0,.055,x),smoothstep(.738,.62,baseP.y));
    joints=vec3(0.,own,3.-own);
    weights=vec3(1.-legs,side*legs,(1.-side)*legs);
  }
  bool panel=r==2.&&bitP(f,8.)>.5&&baseP.y<.935&&pupilBone.x<2.5;
  float carried=0.;
  vec3 hanging=vec3(0.),panelN=no;
  if(panel){
    vec4 clothRow=getP(57);
    carried=clamp(clothRow.x,0.,1.);
    if(carried>.003){
      vec3 delta,sheetN;crewSheet(baseP.xyz,pupilAux.xy,clothRow.y,no,delta,sheetN);
      float aboveSeat=smoothstep(.72,.80,baseP.y);
      delta*=1.-.42*aboveSeat*smoothstep(.935,.90,baseP.y);
      panelN=normalize(mix(sheetN,no,.72*aboveSeat)+vec3(.0,.000001,.0));
      hanging=pos+delta;
    }else carried=0.;
    joints=vec3(0.,3.,4.);weights=vec3(1.,0.,0.);
  }
  vec3 resultP=vec3(0.),resultN=vec3(0.);
  for(int j=0;j<3;j++)if(weights[j]>.0001){
    vec3 ps,ns;poseP(joints[j],pos,no,ps,ns);
    resultP+=ps*weights[j];resultN+=ns*weights[j];
  }
  if(panel){
    if(carried<.999&&baseP.y<.92){
      vec4 q=normalize(getP(38));
      mat3 basis=transpose(mat3(getP(0).xyz,getP(1).xyz,getP(2).xyz));
      vec3 up=basis*pupilSpin(q,vec3(0.,1.,0.)),fr=normalize(basis*pupilSpin(q,vec3(0.,0.,1.)));
      float height=length(up);up/=max(1.e-5,height);
      mat3 frame=mat3(cross(up,fr),up,fr);
      vec3 lo,hi,n0,n1;vec2 angles;
      for(int i=0;i<2;i++){
        int k=3*(i+1);vec4 a=getP(k),b=getP(k+1),c=getP(k+2);
        vec3 v,z;float angle;
        pupilHang(i==0?-1.:1.,vec3(a.w,b.w,c.w),vec3(a.y,b.y,c.y),pos,no,frame,fr,.88*height,v,z,angle);
        if(baseP.y<.60&&angle>.90){
          k+=6;a=getP(k);b=getP(k+1);c=getP(k+2);
          vec4 local=vec4(.88*(pos-vec3(i==0?-.085:.085,.45,0.)),1.);
          float weight=smoothstep(.60,.455,baseP.y)*smoothstep(.55,.92,(angle-.20)/1.28);
          v=mix(v,vec3(dot(a,local),dot(b,local),dot(c,local)),weight);
          z=mix(z,vec3(dot(a.xyz,no),dot(b.xyz,no),dot(c.xyz,no)),weight);
        }
        if(i==0){lo=v;n0=z;angles.x=angle;}else{hi=v;n1=z;angles.y=angle;}
      }
      float side=mix(clamp(baseP.z/.11,-1.,1.),sign(pupilAux.x),abs(pupilAux.x));
      float lead=clamp((angles.y-angles.x)/.30,-1.,1.),both=smoothstep(.5,1.2,min(angles.x,angles.y));
      float split=mix(1.-.8*abs(lead),mix(.15,.85,smoothstep(-.6,.6,side)),both*(1.-abs(lead)));
      float share=clamp(.5+(smoothstep(-.12,.12,baseP.x)-.5)*split+.5*lead*side*abs(side),0.,1.);
      float upper=smoothstep(.66,.92,baseP.y);
      resultP=mix(mix(lo,hi,share),resultP,upper);
      resultN=mix(mix(n0,n1,share),resultN,upper);
    }
    if(carried>0.){
      vec3 shell,ns;poseP(0.,hanging,panelN,shell,ns);
      resultP=mix(resultP,shell,carried);resultN=mix(normalize(resultN),normalize(ns),carried);
    }
  }${PHONE?`
  if(battingP&&r==2.&&baseP.y<1.02&&pupilBone.x<2.5){
    // The hip axes in world space. Only the bottom of the batter's shirt
    // needs the two thighs. The rest of the school reuses its existing pose.
    vec4 halfTurn=getP(38);
    mat3 chest=transpose(mat3(getP(0).xyz,getP(1).xyz,getP(2).xyz));
    vec3 x=pupilSpin(halfTurn,vec3(1.,0.,0.)),z=pupilSpin(halfTurn,vec3(0.,0.,1.));
    mat3x4 left=mat3x4(getP(3),getP(4),getP(5)),right=mat3x4(getP(6),getP(7),getP(8));
    vec4 origin=vec4(0.,0.,0.,1.),up=vec4(0.,1.,0.,0.);
    crewLapped(pos,pupilAux.xy,chest*pupilSpin(halfTurn,x),chest*pupilSpin(halfTurn,z),
               origin*left,up*left,origin*right,up*right,resultP,resultN);
  }`:""}
  vec3 objectNormal=normalize(resultN);
  vec3 colour=shirt.rgb;
  if(r==1.||r==11.)colour=skinP.rgb*vec3(1.03,.965,.93);
  else if(r==2.)colour=winter>.5?vec3(.41,.50,.78):young>.5?trim.rgb:shirt.rgb;
  else if(r==3.)colour=winter>.5?vec3(.41,.50,.78):young+house>.5?trim.rgb:shirt.rgb;
  else if(r==4.)colour=pants.rgb;
  else if(r==5.)colour=young+blue>.5?shirt.rgb:vec3(.0112,.0125,.027);
  else if(r==6.||r==32.)colour=blue>.5?vec3(.014,.063,.24):shirt.rgb;
  else if(r>=36.||r==10.||r==22.)colour=hairP.rgb;
  else if(r==13.)colour=house>.5&&young<.5?vec3(.74,.75,.78):vec3(.010,.010,.012);
  else if(r==14.)colour=house>.5&&young<.5?vec3(.86):vec3(.016);
  else if(r==15.)colour=vec3(.026,.0205,.048);
  else if(r==16.)colour=vec3(.022,.075,.26);
  else if(r==19.)colour=young>.5?vec3(.58,.044,.029):formal>.5?vec3(.86):shirt.rgb;
  else if(r==20.)colour=vec3(.01);
  else if(r==17.||r==18.){float b=hairP.w;colour=b<.5?vec3(.018,.035,.16):b<1.5?vec3(.014,.1,.042):b<2.5?vec3(.042):b<3.5?vec3(.1,.028,.16):b<4.5?vec3(.012):b<5.5?vec3(.028,.15,.27):b<6.5?vec3(.15,.065,.023):vec3(.47,.040,.026);if(r==18.)colour*=.72;} // the bag's own colour, as in bodies.js
  float floorAO=r==11.?.55:r==1.?.60:.42;
  pC=vec4(colour*mix(floorAO,1.,smoothstep(.05,.98,pupilAux.z)),live.x);
  pF=vec4(pupilAux.xy,r,floor(mod(look.y,2048.)*.25+.01));
  if(r!=11.)pF.w=arm;
  pShape=vec4(baseP.xyz,blue+red*2.+4.*bitP(f,8.)+8.*min(1.,bitP(f,1.)+bitP(f,256.)+bitP(f,512.))+16.*bitP(f,4.)+32.*bitP(f,65536.));
  shadeHair=hairP.rgb;
  pShirt=vec4(shirt.rgb,young);pTrim=vec4(trim.rgb,formal);
  float occl=smoothstep(.05,.98,pupilAux.z);
  pShine=vec3(.42+.58*occl,getP(35).zw);
  if(r==11.){
    vec3 line=getP(43).yzw;
    pShine.yz=line.x>500.?vec2(0.):line.xy;
  }
  // Reuse the close-up fibre material. The comb direction is a tangent
  // of the very same scalp and follows the head and the torso.
  if(r>=36.){
    vec3 tw=vec3(dot(getP(0).xyz,along),dot(getP(1).xyz,along),dot(getP(2).xyz,along));
    pShine=normalMatrix*tw;
    float style=getP(42).z;
    pTrim=vec4(getP(43).w,mod(style,4.),mod(floor(style*.25),16.)/15.,pupilAux.z);
    pShirt.rgb=skinP.rgb;
    pF.w=pupilBone.y/255.*.0508;
  }
  vec3 lookUp=baseP.xyz;
  ${PHONE?`// The picture of the clothes shows the hanging sleeve in front of the side of the body: with the arm lifted its hem and folds stood printed on the ribs.
  // So the body reads the picture inside the sleeve's edge and the sleeve outside the body's; at the shoulder both stay as they are.
  if(tileIndex>3.5&&tileIndex<10.5){
    float ax=abs(baseP.x),y=baseP.y,rib=mix(.145+.08*(1.13-y),.122,smoothstep(1.10,1.14,y));
    float sleeve=min(ax,.188); // at the outermost edge of the picture the empty dots beside the sleeve are black
    lookUp.x=sign(baseP.x)*mix(mix(min(ax,rib),max(sleeve,.172),arm),mix(ax,sleeve,arm),smoothstep(1.30,1.38,y));
  }else if(tileIndex==12.&&house>.5)lookUp.x=clamp(baseP.x,-.10,.10); // the side stripe of the winter trousers is drawn below; the one in the picture frayed beside it`:""}
  outfitUV=pageUV(tileIndex==12.&&house>.5?13.:tileIndex,lookUp,shirt.rgb);
 `,b=`
  uniform sampler2D pupilFaces,schoolOutfits;
  float crewFlesh=0.;
  varying vec4 outfitUV,pC,pF,pShape;
  varying vec3 shadeHair;
  varying vec4 pShirt;
  varying vec4 pTrim;
  varying vec3 pShine;
  float bitP(float a,float b){return mod(floor(a/b+.001),2.);}
  #define vAux vec4(pF.xy,pTrim.w,pC.w)
  #define vRestP vec4(pShape.xyz,pF.z)
  #define vWho vec4(0.,0.,pF.w,0.)
  #define vTone shadeHair
  #define vTone2 pShirt.rgb
  #define vHairT pTrim.xyz
  #define vEyeG pShine
  ${HAIR_F}
          float hedge(float q,float g,float m){float h=g>.5?1.6360:1.6340;h+=g>.5?dot(vec4(-0.01,-0.0533,-0.092,-0.0957),clamp(vec4(q)-vec4(0.,0.3,0.6,0.85),vec4(0.),vec4(0.3,0.3,0.25,0.23))):dot(vec4(-0.002,-0.0364,-0.095,-0.05),clamp(vec4(q)-vec4(0.,0.5,0.72,0.92),vec4(0.),vec4(0.5,0.22,0.2,0.2)));h+=g>.5?dot(vec4(-0.075,0.0071,0.1818,0.1444),clamp(vec4(q)-vec4(1.08,1.28,1.42,1.53),vec4(0.),vec4(0.2,0.14,0.11,0.09))):dot(vec4(-0.0533,-0.35,-0.0267,0.3375),clamp(vec4(q)-vec4(1.12,1.27,1.35,1.5),vec4(0.),vec4(0.15,0.08,0.15,0.08)));h+=g>.5?dot(vec4(-0.0083,-0.05,-0.21,-0.0387),clamp(vec4(q)-vec4(1.62,1.74,1.88,2.18),vec4(0.),vec4(0.12,0.14,0.3,0.62))):dot(vec4(0.13,-0.03,-0.2133,-0.0419),clamp(vec4(q)-vec4(1.58,1.68,1.88,2.18),vec4(0.),vec4(0.1,0.2,0.3,0.62)));return h+m*.012*smoothstep(.92,.55,q);}
  float crewBump=0.,crewRough=.88;
  ${HANDS_GLSL.slice(HANDS_GLSL.indexOf("float hline("))}
  float cseg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
  float cline(float d,float w){float a=fwidth(d)*.7+1.e-5;return 1.-smoothstep(w-a,w+a,abs(d));}
  float cstep(float e,float x){float a=fwidth(x)*.7+1.e-5;return smoothstep(e-a,e+a,x);}
  ${UNIFORM_GLSL.split("// the navy blazer")[0]}
  ${typeof LEAN<"u"&&LEAN?`// Android: the same jacket, pullover and badge with one softness for all lines. The full ones (ten lines each measured by itself, ribs by angle, letters in the badge) took a
  // third of the paint of all children near by (10 ms of a picture at break) for things smaller than a dot of a phone.
  float leanSoft(vec3 p){return (abs(dFdx(p.y))+abs(dFdy(p.y)))*.7+.0003;}
  float leanLine(float d,float wide,float w){return 1.-smoothstep(wide-w,wide+w,abs(d));}
  vec3 leanBadge(vec3 c,vec2 q,float white,float on){float l=dot(q,q);if(on<.5||l>1.06)return c;
    vec3 ring=vec3(.47,.018,.034),e=mix(mix(vec3(.13,.40,.66),vec3(.80,.73,.72),white),ring,smoothstep(.38,.50,l));float s=max(abs(q.x)-.20+.20*q.y,abs(q.y-.06)-.36);
    e=mix(e,mix(vec3(.70,.42,.07),ring,white),1.-smoothstep(-.02,.05,s));return mix(c,e,1.-smoothstep(.92,1.06,l));}
  vec3 leanJacket(vec3 p,vec2 x,float arm,float hood,vec3 house,vec3 navy){
    float w=leanSoft(p),ax=abs(p.x),front=step(0.,p.z),collar=step(.5,x.x),seam=p.y>1.215?smoothstep(-.002,.002,ax-mix(.137,.158,smoothstep(1.225,1.365,p.y))):step(.5,arm),body=(1.-seam)*(1.-collar),sl=seam*(1.-collar),z=front*(1.-sl);vec3 c;
    if(hood<.5){float d=1.2195-p.y;c=mix(navy,house,max(collar,body*smoothstep(-w,w,p.y-1.226)));
      c=mix(c,vec3(.80,.80,.82),max(body,sl)*leanLine(d-.0165*clamp(floor(d/.0165+.5),0.,2.),.0040,w));c=mix(c,vec3(.03,.034,.045),z*leanLine(p.x,.0042,w));}
    else{c=mix(navy,house,z*leanLine(p.x,.0110,w));c=mix(c,vec3(.03,.034,.045),z*leanLine(p.x,.0036,w));
      c=mix(c,house,front*body*step(p.y,1.222)*leanLine(ax-.108+.030*smoothstep(1.10,1.215,p.y),.0023,w));}
    c*=1.-.09*(body*step(p.y,.832)+sl*step(p.y,.900));
    return leanBadge(c,vec2(p.x-.086,p.y-(hood>.5?1.262:1.272))/(hood>.5?.027:.0215),1.-hood,front*body);}
  vec3 leanPullover(vec3 p,vec2 x,vec3 wool){
    float w=leanSoft(p),d=x.x*.05;vec3 c=wool*1.06*(1.-.10*(1.-smoothstep(-w,w,p.y-.8815)));
    c=mix(c,vec3(.70,.74,.76),max(leanLine(d-.0050,.0017,w),leanLine(d-.0118,.0017,w))*(1.-x.y)*max(step(.105,abs(p.x)),smoothstep(-.004,.018,p.z)));
    return leanBadge(c,vec2(p.x-.091,p.y-1.246)/.0245,0.,step(0.,p.z));}`:""}
  ${SHOES_GLSL.replace(/cloth[A-Z]\w*=[^;]+;/g,"")}
 `,v=`
  if(pC.w<.999){vec2 a=floor(gl_FragCoord.xy),b=floor(gl_FragCoord.xy*.5);
    if(fract(dot(b,vec2(.5,b.y*.75)))*.25+fract(dot(a,vec2(.5,a.y*.75)))>=pC.w)discard;}
  vec3 tint=pC.rgb,p=pShape.xyz;float kind=floor(pF.z+.5),tile=floor(outfitUV.z+.5),ff=pShape.w,ax=abs(p.x);
  float blue=bitP(ff,1.),red=bitP(ff,2.),kurta=bitP(ff,4.);
  if(kind==11.){
    float k=floor(pF.w+.5)-1.;vec2 q=clamp((pF.xy-vec2(.225,.040))/vec2(.55,.775),vec2(.006),vec2(.994));
    vec3 face=texture2D(pupilFaces,(vec2(mod(k,6.),floor(k/6.+.001))+q)/vec2(6.,5.)).rgb;
    tint*=mix(vec3(1.),face*face*2.2,smoothstep(.0,.045,p.z));
    float hq=abs(atan(p.x,p.z-.009)),cut=hedge(hq,bitP(ff,8.),0.);
    cut+=pShine.y*exp(-hq*hq/.1764)+pShine.z*exp(-pow((hq-.66)/.24,2.));
    tint=mix(tint,shadeHair*2.0+vec3(.006,.004,.003),smoothstep(cut-.006,cut+.005,p.y));
    if(p.y<1.428-.034*smoothstep(.068,.057,length(vec2(p.x,p.z+.006)))&&(ax>.034||p.z<.0))discard;
  }else if(kind==12.){float d=length(pF.xy-pShine.yz);
    tint=mix(vec3(.055,.026,.013),vec3(.42,.397,.37),smoothstep(.36,.46,d));
    tint*=mix(.42,1.,smoothstep(.62,.05,pF.y));
    tint+=vec3(.95)*(1.-smoothstep(.045,.085,length(pF.xy-vec2(.13,.17))));}
  #ifdef STRANDS
  else if(kind>35.5&&kind<42.5)tint=hairStrand(kind,p,shadeHair);
  #endif
  else if(tile>=0.){
   float jkt=red*blue,winter=red+blue,coat=red-jkt,pull=blue-jkt;
   float front=step(.0,p.z),jack=bitP(ff,32.),jr=pShirt.w,formal=pTrim.w;
   float house=(1.-formal)*(1.-jack)*(1.-jr);
   float cutaway=coat*front*step(ax,.115)*step(p.y,.945);
   if(kind==4.){
     if(kurta>.5&&p.y>.872||house>.5&&p.y>.868||formal+jack>.5&&jr+winter<.5&&p.y>(jack>.5?.962:.998))discard;
     if(winter>.5&&p.y>(pull>.5?.862:cutaway>.5?kurta>.5?.76:.935:.818))discard;
     if(pF.x>.5&&p.y>.70&&p.y<.86&&!gl_FrontFacing)discard;
   }
   // Keep the white cuff and shirt collar visible at every arm angle.
   if(tile==10.&&coat>.5&&p.y>(cutaway>.5?.90:.768))discard;
   if(tile==9.&&pull>.5&&pF.w<.5&&(p.y<1.212||ax<.112&&p.y<(p.z<0.?1.392:min(1.385,1.246+1.8*ax))))discard;
   if(kind==15.&&winter-pull>.5&&p.y<max(1.155+3.6*ax,coat>.5?1.262+1.9*ax:0.))discard;
   if((kind==5.||kind==6.)&&coat>.5&&front>.5&&pF.x<.5&&ax<.060&&p.y>1.162+3.6*ax)discard;
   float corner=1.;
   if(kind==6.&&coat>.5&&pF.x<.5&&front>.5&&p.y<.940){
     float edge=ax-.082*pow(clamp((.940-p.y)/.140,0.,1.),1.7);
     if(edge<0.)discard;
     corner=1.-.35*(1.-smoothstep(.0,.0022,edge));
   }
   vec2 t=vec2(2.*mod(tile,4.),floor(tile/4.)),back=vec2(step(p.z,0.),0.);
   vec2 uv=vec2(.5+.5*(1.-2.*back.x)*outfitUV.x,outfitUV.y);
   // The atlas is two projections per garment. A change from front to
   // back is not a giant fabric footprint at the side seam.
   vec2 dp=outfitUV.xy*vec2(.0625,.25);
   vec4 cloth=textureGrad(schoolOutfits,(t+back+clamp(uv,.002,.998))*vec2(.125,.25),dFdx(dp),dFdy(dp));
   tint=mix(tint,cloth.rgb*cloth.rgb,smoothstep(.2,.9,cloth.a));
   tint*=corner;
   // Preserve sub-texel stitching and the school crest using the same
   // anti-aliased marks as the full garment.
   if(tile<4.&&kind==6.){
     vec3 surface=${typeof LEAN<"u"&&LEAN?"leanJacket":"houseJacket"}(p,pF.xy,pF.x<.5?pF.w:0.,pShirt.w,pShirt.rgb,pTrim.rgb);
     tint=surface*max(.9,pShine.x);
   }
   if(tile==11.&&kind==5.)tint=${typeof LEAN<"u"&&LEAN?"leanPullover":"pullover"}(p,pF.xy,pShirt.rgb)*pShine.x;
   if(tile==13.&&kind==4.&&blue+red>1.5){
     float a=abs(atan(p.z,ax-.085))*.074;
     float line=cline(a-.0058,.0026)*step(p.y,.86)*(1.-step(ax,.105)*step(.66,p.y));
     tint=mix(tint,vec3(.78,.78,.8),line);
   }else if(tile==13.&&kind==4.){
     float side=abs(atan(p.z,ax-.085));
     float stripe=(1.-smoothstep(.085,.100,side))*step(p.y,.86);
     tint=mix(pC.rgb,pShirt.rgb*pShine.x,stripe);
   }
   if(p.z>0.){
     if(kind==2.&&coat>.5&&p.y>1.04&&pF.x<.5){
       float d=(1.262+1.9*ax-p.y)/2.147;
       if(d>0.){
         tint=vec3(.0095,.0480,.0720)*(.86+.22*step(.5,fract(p.x*260.)));
         tint=mix(tint,vec3(.74,.77,.80),cline(d-.0062,.0021));
         tint=mix(tint,vec3(.17,.42,.62),cline(d-.0125,.0021));
       }
       tint*=1.-.35*(1.-smoothstep(.0,.004,abs(d)))*step(d,0.);
     }
     if(kind==2.&&formal>.5&&kurta+winter+jr<.5||kind==6.&&coat>.5&&pF.x<.5&&pF.y<.5){
       vec2 centre=kind==2.?vec2(.077,1.238):vec2(.094,1.196);
       vec4 b=schoolBadge((p.xy-centre)/(kind==2.?.0225:.027),0.);
       tint=mix(tint,b.rgb,b.a);
     }
     bool overCoat=kind==2.&&coat>.5&&p.y>1.04&&pF.x<.5&&bitP(ff,16.)>.5;
     if(overCoat||((tile==9.||tile==10.||tile==14.||tile>=4.&&tile<8.)&&winter+jr<.5&&kind!=3.&&kind!=5.)){
       float d=cseg(vec2(ax,p.y),overCoat?vec2(.046,1.42):vec2(.062,1.425),vec2(.003,1.135));
       float weave=(1.-smoothstep(.0018,.0028,d))*step(.40,fract(p.y*26.))*step(.35,fract(p.y*210.));
       vec3 ribbon=mix(vec3(.105,.145,.034),vec3(.42,.43,.20),weave*.75);
       float cover=1.-smoothstep(.0064,.0076,d);
       tint*=1.-.25*(1.-smoothstep(.007,.012,d))*(1.-cover);
       tint=mix(tint,ribbon,cover);
     }
   }
  }
  if(kind==17.||kind==18.){ // the school bag: seams, zips, and what is sewn on (bodies.js, the student's own)
    if(pF.x>1.5){float q=floor(pF.x+.5);tint=q==2.?vec3(.017,.024,.034)*pShine.x:q==3.?tint*.58:(q==4.?vec3(.35,.38,.4):vec3(.57,.62,.66))*pShine.x;}
    else{float back=step(.17,-p.z),zip=cline(pF.y-.80,.02)*step(17.5,kind)*back,thread=cline(pF.y-.742,.005)*back*step(17.5,kind),seams=cline(abs(p.z+.197)-.014,.004)*step(.125,ax)*step(kind,17.5);
      tint=(tint*(1.-.67*max(seams,zip)-.20*thread)+vec3(.18)*zip*(.55+.45*sin(p.x*1250.)))*(.82+.18*smoothstep(.962,1.18,p.y));}
  }
  if(kind==1.)tint=handColour(tint,p,pF.x,pF.y*4.);
  if(kind==13.||kind==14.&&pF.x>.5)tint=shoeColour(tint,p,kind,step(.18,pC.b));
  if(kind==16.){
    vec2 q=pF.xy;
    tint=vec3(.80,.82,.76);
    if(q.y>.8||q.y<.09)tint=vec3(.40,.50,.06);
    if(abs(q.y-.555)<.17&&abs(q.x-.5)<.20)tint=vec3(.20,.42,.66);
    if(length((q-vec2(.5,.60))*vec2(1.,1.3))<.080)tint=vec3(.30,.15,.09);
    if(abs(q.y-.30)<.021||abs(q.y-.22)<.021)tint=vec3(.18,.23,.28);
  }
  crewFlesh=(kind==1.||kind==11.)?1.:0.;
  diffuseColor.rgb*=tint;
 `,F=`
  #include <project_vertex>
  float under=0.;
  if(r==4.){
    if(formal<.5||winter>.5)under=.03*smoothstep(.735,.785,baseP.y);
    if(bitP(f,8.)>.5)under=max(under,(red>.5?.12:.039)*smoothstep(.48,.61,baseP.y));
    else if(red>.5&&blue<.5)under=max(under,.075*smoothstep(.63,.71,baseP.y));
  }
  if(r==2.&&blue>.5)under=.015;
  if(r==2.&&bitP(f,8.)>.5&&red>.5)under=.06*smoothstep(.67,.74,baseP.y);
  if(r==16.)under=${PHONE?"-.022":"-.008"}; // the name card hangs in front of the tie
  if((r==17.||r==18.)&&baseP.z>-.10)under=${PHONE?"-.024":"-.014"}; // the straps lie on the shirt, never in it
  if(under!=0.&&projectionMatrix[2][3]<-.5)gl_Position.z-=projectionMatrix[3][2]*under/gl_Position.w;
 `;return w.customProgramCacheKey=()=>"campus-textured-v1",w.onBeforeCompile=l=>{l.uniforms.pupilRows={value:u},l.uniforms.shapeTable=k,l.uniforms.pupilT=o.mat.userData.T,l.uniforms.pupilFaces=e.CREW.faces,l.uniforms.schoolOutfits={value:n},l.uniforms.crewStrand=e.HAIR.sheet,l.vertexShader=l.vertexShader.replace("#include <common>",`#include <common>
`+p+`
`).replace("#include <beginnormal_vertex>",A+`
`).replace("#include <begin_vertex>","vec3 transformed=resultP;").replace("#include <project_vertex>",F),l.fragmentShader=l.fragmentShader.replace("#include <common>",`#include <common>
`+b).replace("#include <color_fragment>",v).replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>"+HAIR_NORMAL).replace("#include <lights_fragment_begin>",hairLoop).replace("vec3 outgoingLight",HAIR_LIGHT.replace("/*ROOM*/",/int roomAt\b/.test(l.fragmentShader)?"if(roomAt<0)":"")+"vec3 outgoingLight").replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
roughnessFactor=kind==12.?.15:kind>=36.?.76:kind==15.||kind==19.?.50:kind==20.?.25:crewRough;`)},w}const LISTS={people:["head-boy","head-girl","trousers","shirt","polo","hands","arms","derby","trainers","card","bag","blazer","lapelM","kurta","kurtaLow","vestP","tie","glasses-boy","glasses-girl"],staff:["st-tie","st-house","st-pull","st-hood"],hair:["y-short","g-plait","g-loops","g-tied","y-crop","y-short-r","y-side","y-side-r","y-fringe","y-fringe-r","g-side","g-side-r","y-curly","g-bob","g-half","g-pony","y-top","y-top-r"]},buffers=o=>{const e=new Set,n=k=>{if(ArrayBuffer.isView(k))e.add(k.buffer);else if(k&&typeof k=="object")for(const u in k)n(k[u])};return n(o),[...e]},send=o=>postMessage(o,buffers(o)),copy=o=>{const e={};for(const n in o)e[n]=ArrayBuffer.isView(o[n])?o[n].slice():o[n];return e},arrays=o=>({P:o.attributes.position.array,N:o.attributes.normal.array,bone:o.attributes.bone.array,aux:o.attributes.aux.array,mor:o.attributes.mor&&o.attributes.mor.array,T:o.index.array}),digits="#$%&()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[]^_abcdefghijklmnopqrstuvwxyz{|}~ !",BASE=45,DIGIT=new Map([...digits].map((o,e)=>[o,e])),known=(o,e)=>{const n=self.__kbicShapes&&self.__kbicShapes[o];if(!n||n[0]!==e.P.length/3)return null;const k=new Uint16Array(n[1]);let u=0,P=0,w=0,p=1;for(const A of n[2]){const b=DIGIT.get(A);if(w+=b%BASE*p,b>=BASE){p*=BASE;continue}u+=w&1?-(w+1)/2:w/2,k[P++]=u,w=0,p=1}return P===k.length?k:null},noted=o=>{let e=0,n="";for(const k of o){let u=k-e;for(e=k,u=u<0?-2*u-1:2*u;u>=BASE;)n+=digits[BASE+u%BASE],u=Math.floor(u/BASE);n+=digits[u]}return n},shapes=o=>{for(const e of o){const n=CREW.pieces[e];if(!n)continue;const k=arrays(n),u=lightJob(e,k),P=performance.now(),w=u&&!u.ribbon&&known(e,k)||(u?thinJob(u,thinMesh)[0]:k.T),p=lightPart(e,k,w);self.noteShapes&&u&&!u.ribbon&&noteShapes(e,[k.P.length/3,w.length,noted(w)]),p&&send({part:[e,p,Math.round(performance.now()-P)]})}},fetchFile=o=>{try{o.shapes&&!self.__kbicShapes&&importScripts(o.shapes)}catch{}importScripts(o.url),postMessage({got:o.do})},WORK={people(o){fetchFile(o);const e=unpackPeople(self.__kbicPeople);self.__kbicPeople=null;for(const u of e.list)e.piece(u);const n=e.finish().out,k={};for(const u of LISTS.people)n[u]&&(k[u]=copy(n[u]));send({people:n}),keepPieces(k),shapes(LISTS.people)},staff(o){fetchFile(o);const e=unpackPeople(self.__kbicStaff);self.__kbicStaff=null;for(const k of e.list)e.piece(k);const n={};for(const k of LISTS.staff)e.out[k]&&(n[k]=copy(e.out[k]));send({staff:e.out}),keepPieces(n),shapes(LISTS.staff)},staffHair(o){fetchFile(o);const e=growHair(self.__kbicMore);self.__kbicMore=null,send({staffHair:{list:e.list.map(n=>({n:n.n,r:n.r,l:n.l,q:e.build(n)}))}})},hair(o){fetchFile(o);const e=growHair(self.__kbicHair);self.__kbicHair=null;const n=e.list.map(P=>({n:P.n,r:P.r,l:P.l,q:e.build(P)})),k={},u=[];for(const P of LISTS.hair){const w=/^(.*)-r$/.exec(P),p=n.find(A=>A.n===P)||w&&n.find(A=>A.n===w[1]);if(p)for(const A of["cap","locks"]){const b=p.q[A];if(!b.v)continue;const v=(A==="cap"?"hair*":"locks*")+P;k[v]=p.n===P?copy(b):mirrorHair(copy(b)),u.push(v)}}send({hair:{list:n,lash:e.lash}}),keepPieces(k),shapes(u)},dots(o){send({dots:typeof OffscreenCanvas=="function"?strandDots(o.w,o.h,(e,n)=>new OffscreenCanvas(e,n)):null})},thin(o){postMessage({id:o.id,ix:thinJob(o.job,thinMesh)})},paint(o){THREE.ShaderChunk={lights_fragment_begin:o.lights};const e=n=>{const k=[],u=A=>({replace(b,v){return k.push([A,b,typeof v=="function"?v():v]),this},toString:()=>n?"int roomAt":"",match:()=>null}),P={value:null},w=schoolMaterial({mat:{userData:{T:P}}},{CREW:{faces:P},HAIR:{sheet:P}},null,P,null),p={uniforms:{},vertexShader:u("v"),fragmentShader:u("f")};return w.onBeforeCompile(p),{log:k,o:w.o,defines:w.defines,soft:!!w.alphaToCoverage,key:w.customProgramCacheKey()}};send({paint:[e(!1),e(!0)]})}};onmessage=o=>{const e=o.data;try{WORK[e.do](e),postMessage({done:e.do})}catch(n){postMessage({no:String(n&&n.stack||n),of:e.do})}};
