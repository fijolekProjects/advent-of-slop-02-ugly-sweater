// Bake seamless yarn relief and dye coordinates. Build with C++17 and zlib.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <random>
#include <vector>
#include <zlib.h>
using namespace std;
constexpr int tileWidth=6, scale=512, sizePx=tileWidth*scale;
struct Sample { float depth=-1, light=.24, u=0,v=0; };
vector<Sample> samples(sizePx*sizePx);
Sample& at(int x,int y){
  return samples[((y+sizePx)%sizePx)*sizePx+(x+sizePx)%sizePx];
}
mt19937 rng(4711);
double randomUnit(){return generate_canonical<double,32>(rng);}
double jitter(){return randomUnit()*2-1;}
constexpr double tau=6.28318530718;

// Spin crimped wool fibers into three plies following each curved stitch leg.
void leg(int col,int row,int side){
  double turn=tau*randomUnit(),bend=.038*jitter(),lean=.03*jitter();
  double loft=.022*jitter(), thickness=1+.06*jitter();
  for(int f=0;f<680;f++){
    bool fly=f>=603;
    double phi=tau*(f%3)/3+turn, rotation=tau*randomUnit();
    double r=sqrt(randomUnit())*.126, twist=.75+.2*jitter();
    double phase=tau*randomUnit(), speed=24+14*jitter();
    double radius=fly?.78+randomUnit():2.2+randomUnit()*1.5;
    double tint=1+.22*jitter(), frizz=fly?.055*randomUnit():.012;
    double bulge=fly?.045+.36*pow(randomUnit(),2):0;
    double where=randomUnit(),span=.09+.26*randomUnit();
    double lastX=0,lastY=0,lastZ=0;
    for(int k=0;k<=180;k++){
      double t=k/180.,s=sin(t*M_PI);
      double a=phi+side*(t*5.2+.22*sin(t*7)), b=rotation-side*twist*t*7;
      double lift=bulge*exp(-pow((t-where)/span,2));
      double w=(.135*cos(a)+r*cos(b)+frizz*sin(phase+t*speed)+.005*sin(phase+t*93)+.002*sin(phase+t*143)+lift*cos(b*.6))*thickness;
      double d=(.135*sin(a)+r*sin(b)+frizz*cos(phase+t*speed)+lift*.75)*thickness;
      double cx=.5+side*(.42-.35*t+bend*s+.026*sin(6*t)+lean);
      double x=(col+cx+w)*scale, y=(row-.26+1.51*t+side*w*.32)*scale;
      double z=.27*s-.16+loft+d-.06*cos(2*t*M_PI);
      double lit=tint*(.83+.24*s+.78*d-.53*w);
      if(k){
        int steps=1+int(hypot(x-lastX,y-lastY)/radius);
        for(int p=1;p<=steps;p++){
          double q=double(p)/steps;
          double px=lastX+q*(x-lastX),py=lastY+q*(y-lastY),pz=lastZ+q*(z-lastZ);
          for(int j=int(py-radius);j<=py+radius;j++)for(int i=int(px-radius);i<=px+radius;i++){
            double dx=i-px,dy=j-py,rr=1-(dx*dx+dy*dy)/(radius*radius);
            if(rr<=0)continue;
            Sample& hit=at(i,j);
            double depth=pz+sqrt(rr)*radius/scale;
            if(depth>hit.depth){
              hit={float(depth),float(lit*(.87+.2*rr-.13*(dx+dy)/radius)),
                   float(col+.5-double(i)/scale),float(row+.5-double(j)/scale)};
            }
          }
        }
      }
      lastX=x;lastY=y;lastZ=z;
    }
  }
}

void number(FILE* f,unsigned v){
  for(int i=24;i>=0;i-=8)fputc((v>>i)&255,f);
}
void chunk(FILE *f,const char *type,const vector<unsigned char>& bytes){
  number(f,bytes.size());fwrite(type,1,4,f);
  auto crc=crc32(0,(const Bytef*)type,4);
  if(!bytes.empty()){
    fwrite(bytes.data(),1,bytes.size(),f);
    crc=crc32(crc,bytes.data(),bytes.size());
  }
  number(f,crc);
}
int main(){
  for(int i=0;i<tileWidth;i++)for(int j=0;j<tileWidth;j++)for(int side:{-1,1})leg(i,j,side);
  vector<unsigned char> image;
  constexpr int n=sizePx/2;
  for(int y=0;y<sizePx;y+=2){
    image.push_back(1);
    for(int x=0;x<sizePx;x+=2){
      double l=0,u=0,v=0;
      for(int i=x;i<x+2;i++)for(int j=y;j<y+2;j++){
        Sample s=at(i,j);
        double shadow=0;
        for(int r:{6,17,40,83}){
          for(int dir:{-1,0,1}){
            double dz=at(i-r+dir*r/2,j-r-dir*r/2).depth-s.depth;
            shadow+=clamp(dz*scale/r-.38,0.,1.);
          }
        }
        l+=(s.depth<-.55?.19+.08*randomUnit():s.light*(1-shadow*.046));u+=s.u;v+=s.v;
      }
      image.push_back(clamp(int(l*42),0,255));
      image.push_back(clamp(int(128+u*30),0,255));
      image.push_back(clamp(int(128+v*30),0,255));
    }
  }
  // Horizontal PNG filtering keeps consecutive dye coordinates compact.
  for(int row=0;row<n;row++){
    auto start=image.begin()+row*(1+3*n)+1;
    for(int k=n*3-1;k>=3;k--)start[k]-=start[k-3];
  }
  uLongf len=compressBound(image.size());
  vector<unsigned char> bytes(len);
  compress2(bytes.data(),&len,image.data(),image.size(),9);bytes.resize(len);
  FILE *f=fopen("public/wool.png","wb");
  fwrite("\211PNG\r\n\032\n",1,8,f);
  chunk(f,"IHDR",{0,0,n>>8,n&255,0,0,n>>8,n&255,8,2,0,0,0});
  chunk(f,"IDAT",bytes);chunk(f,"IEND",{});fclose(f);
}
