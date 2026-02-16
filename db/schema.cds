namespace players;

using { cuid, managed } from '@sap/cds/common';

entity Players : cuid, managed {
  @mandatory
  name   : String(80);

  @mandatory
  @assert.format: '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+[.][A-Za-z]{2,}$'
  email  : String(255);

  scores : Composition of many Scores
             on scores.player = $self;
}

entity Scores : cuid, managed {
  @mandatory
  player   : Association to Players;

  @mandatory
  @assert.range: [(0), _]
  points   : Integer;

  match    : String(80);
  playedAt : Date;
}
