#pragma once
#include "camera.h"
#include "gate.h"
#include "garden.h"
#include "lake.h"
#include "flight.h"

inline void build(Mesh& m,int cut){
  if(cut==0){
    archway(m);
    gateGarden(m);foreground(m);
  }else if(cut<6)street(m,cut);
  else if(cut==6||cut==7||cut==10)luojia(m,cut);
  else eastLake(m,cut);
  m.place();
  if(cut==9||cut==10)fleet(m,cut);
  planeShape(m,10);
}
