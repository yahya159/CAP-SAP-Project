using { players as db } from '../db/schema';

service PlayerService {
  @cds.redirection.target
  entity Players as projection on db.Players;

  entity Scores as projection on db.Scores;

  entity PlayerTotals as select from db.Players {
    key ID,
    name,
    email,
    sum(scores.points) as totalPoints : Integer
  } group by ID, name, email;
}
