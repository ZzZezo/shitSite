let promoteColor = "#5FC385";
let promoteplayoffColor = "#A8F5B2";
let relegateColor = "#F87171";
let relegateplayoffColor = "#FEAAAF";
let CLColor = "#3E99FF";
let ELColor = "#EB8F5A";
let CoLColor = "#5FC385";
let championColor = "#FFD700";

const trophyTypes = {
    "Champions League Winner": {priority:1, imageURL:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSCgMo-awFVXlfYBMEUuhA9MvKEUWK4cYA3lw&s"},
    "Europa League": {priority:2, imageURL:"https://amballcom.de/wp-content/uploads/2016/05/UEFA-EL-150-AP_FRONT_1_1000px.png"},
    "Conference League": {priority:3, imageURL:"https://amballcom.de/wp-content/uploads/2022/05/UEFA_UECL-100_-FRONT_1000px-1.png"},
    "1.Bundesliga Champion": {priority:4, imageURL:"https://kochundbergfeld.de/wp-content/uploads/2020/11/dfb-meisterschale-sterlingsilber.png"},
    "DFB Pokal Winner": {priority:5, imageURL:"https://kochundbergfeld.de/wp-content/uploads/2020/11/dfb-pokal-trophaee.png"},
    "2.Bundesliga Champion": {priority:6, imageURL:"https://lh4.googleusercontent.com/proxy/7jPhvch2QEkL_Eo2TRI1uNNVx2NFB9s16aaAvioBvMzSKBU91w4BOhkI16xVa6QVFmpbX_S6GymoOJg_WaS3pRnqetWv1k9GH4yQ5CURzwU"},
    "3.Bundesliga Champion": {priority:7, imageURL:"https://fifa-town.s3.eu-central-1.amazonaws.com/images/trophies/3._deutschland_meister.png"},
    "Primera Division Champion": {priority:4, imageURL:"https://tmssl.akamaized.net//images/erfolge/verybigquad/11.png?lm=1520606997"},
    "Copa del Rey Winner": {priority:5, imageURL:"https://tmssl.akamaized.net//images/erfolge/verybigquad/94.png?lm=1520606999"},
    "1.HNL Champion": {priority:4, imageURL:"https://tmssl.akamaized.net//images/erfolge/verybigquad/26.png?lm=1461847499"},
    "Hrvatski Nogometni Kup Winner": {priority:5, imageURL:"https://upload.wikimedia.org/wikipedia/hr/2/29/Kup_HNS.jpg"},
    "Premier League Champion": {priority:4, imageURL:"https://tmssl.akamaized.net//images/erfolge/header/12.png?lm=1520606997"},
    "FA Cup Winner": {priority:5, imageURL:"https://tmssl.akamaized.net//images/erfolge/verybigquad/29.png?lm=1520606999"},
    "Serie A Champion": {priority:4, imageURL:"https://i.pinimg.com/originals/0e/f9/50/0ef95050b935cd5b75e5f2448b2c833a.png"},
    "Ligue 1 Champion": {priority:4, imageURL:"https://i.redd.it/rank-the-top-5-leagues-trophies-from-best-to-worst-v0-pkd7jp2si8zd1.png?width=800&format=png&auto=webp&s=bd1a775adfe89ae1a8f3d43e8023e216e6853abc"},
    "Eredivisie Champion": {priority:4, imageURL:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdJpd_LC5e95CZI7rU4f3xuA5ArF-Q32KGdw&s"},
    "Süper Lig Champion": {priority:4, imageURL:"https://tmssl.akamaized.net//images/erfolge/verybigquad/20.png?lm=1714987496"},
}

let loadedLeagues; //initialized at bottom (later dynamically), stores the leagues the game will cycle through
let loadedCups; //initialized at bottom (later dynamically), stores the leagues the game will cycle through
let activeLeague; //the league thats currently selected, used to dropdown.value
let finshedLeagues = [];
let autoSkipped = []; //names of loaded competitions whose matchdays/rounds are simulated automatically

let seasonCalendar; //stores the one Object of the Calendar class
let seasonManager;

//store all trophies that were won over the seasons
let trophyWinners = {};

let isSeasonOver = false; //set to true when season is over, but maybe won't be needed ?

let userRandomness = 13.5;

let currentSeason = 1; // Start with season 1, count +1 every season
const earliestYear = 24; //the earliest implemented year. Indicates where player can travel in time to
const latestYear = 26; //the latest implemented year. Indicates where player can travel in time to
let currentYear = latestYear; // the year the season started in, so season 24/25 would be currentYear=24
let firstYear = currentYear; // what year the player is starting the game in

//IS SAVING ENABLED?
let savingEnabled = false;
const MAX_SAVE_SLOTS = 3;
const SAVE_SLOT_PREFIX = "FBC_save_slot_";
let activeSaveSlot = 1;
let activeSaveName = "Save Slot 1";
let activeSaveDescription = "";

//IS LOGOS ENABLED?
let logosEnabled = true;

//settings or idk
let show_color_in_match_list = true;
let diagram_dividing_lines = "horizontal";

//debug variables
let debug_fast_skip = false; //if true, fills out every game with 1-1
let debug_console_tables = false; //if true, prints the tables to the console
let debug_log_everything = false; //if true, a lot more things are being logged in the console

// ── Match simulation constants ──────────────────────────────────────────────
// Calibrated so equal-rated teams produce ~46% H / 25% D / 29% A and ~2.7
// total goals per match — matching European top-league averages.
// Both simulateMatch and fullSimulation use these so loaded/unloaded leagues
// behave consistently.
//
// SIM_K=3.5 verified against real Bundesliga data: Bayern ~78 pts, Kiel ~27 pts,
// Dortmund/Leverkusen ~60-64 pts — matching actual 2024-25 standings.
// With SIM_K=1.3 (old) Bayern only got ~59 pts, making all clubs look mediocre.
const SIM_HOME_BASE  = 1.55;  // expected home goals, equal teams
const SIM_AWAY_BASE  = 1.15;  // expected away goals, equal teams
const SIM_K          = 3.5;   // strength exponent on rating ratio
const SIM_RATIO_CAP  = 1.5;   // max effective rating ratio — prevents absurd lambdas
                               // in cross-tier cup games (e.g. Bayern vs 4th-tier)
                               // without affecting normal within-league matches
const SIM_FORM_MIN   = 0.82;  // worst match-day form multiplier
const SIM_FORM_RANGE = 0.36;  // [0.82, 1.18] — symmetric around 1.0
const SIM_MAX_GOALS  = 12;    // hard ceiling against freak Poisson outliers
// ────────────────────────────────────────────────────────────────────────────

// Max rating points a club can gain/lose per season from league performance.
// Higher for prestigious leagues so that performance there matters more.
function ratingKFactor(level) {
    if (level === 1) return 30;
    if (level === 2) return 22;
    if (level === 3) return 16;
    return 12;
}

/** Simulate a single match scoreline using the shared Poisson rating model. */
function simulateMatchGoals(homeRating, awayRating) {
    const homeLambda = SIM_HOME_BASE * Math.pow(Math.min(homeRating / awayRating, SIM_RATIO_CAP), SIM_K)
                       * (SIM_FORM_MIN + Math.random() * SIM_FORM_RANGE);
    const awayLambda = SIM_AWAY_BASE * Math.pow(Math.min(awayRating / homeRating, SIM_RATIO_CAP), SIM_K)
                       * (SIM_FORM_MIN + Math.random() * SIM_FORM_RANGE);
    return {
        homeGoals: Math.min(poisson(homeLambda), SIM_MAX_GOALS),
        awayGoals: Math.min(poisson(awayLambda), SIM_MAX_GOALS),
        homeLambda,
        awayLambda
    };
}

class Club { //all clubs
    constructor(name,HardcodedRating,logoURL = "EMPTY") {
        this.name = name;
        this.displayName = name;
        this.leagueStats = {};  //a list of all leagues it takes part and the points it has in that league
        this.matches=[]; //lists every match the club plays in (or should, i'm not sure if it also tracks cup games etc.)
        this.hardcodedRating = HardcodedRating; //used for simulation^

        if(logosEnabled)this.logoURL = logoURL;
        else this.logoURL = "EMPTY";

        this.highestVictorySpan = 0;
        this.highestVictoryGoals = 0;
        this.highestVictoryMatch = null;

        this.highestLossSpan = 0;
        this.highestLossGoals = 0;
        this.highestLossMatch = null;//

        this.totalGoals = 0;
        this.totalMatches = 0;
        this.totalVictories = 0;
        this.totalDefeats = 0;
        this.totalDraws = 0;

        this.currentLeagueLevel = -1;

        this.seasonalPositions = {};
        this.historicalPositions = {};
        this.historicalPositionsMainLeague = [];

        //tmp
        this.justGotPromoted = false;
        this.justGotRelegated = false;

        this.trophies = {};
    }

    //init league stats on league creation --> is called when a league is created, for any club in the league
    initializeLeagueStats(leagueName) {
        if (!this.leagueStats[leagueName]) {
            this.leagueStats[leagueName] = 0;  //Set initial points to 0 for the league
        }
    }

    addMatch(match) {
        this.matches.push(match);
    }

    getLeagues() {
        return Object.keys(this.leagueStats);
    }

    _updateExtremeMatch(match, isVictory) {
        let clubGoals, oppGoals;
        if (match.homeClub == this) {
            clubGoals = match.homeGoals;
            oppGoals = match.awayGoals;
        } else if (match.awayClub == this) {
            clubGoals = match.awayGoals;
            oppGoals = match.homeGoals;
        } else {
            return;
        }

        const span = isVictory ? (clubGoals - oppGoals) : (oppGoals - clubGoals);
        const spanKey = isVictory ? "highestVictorySpan" : "highestLossSpan";
        const goalsKey = isVictory ? "highestVictoryGoals" : "highestLossGoals";
        const matchKey = isVictory ? "highestVictoryMatch" : "highestLossMatch";
        const compareGoals = isVictory ? clubGoals : oppGoals;

        if (span > this[spanKey] || (span === this[spanKey] && compareGoals > this[goalsKey])) {
            this[spanKey] = span;
            this[goalsKey] = compareGoals;
            this[matchKey] = match;
        }
    }

    checkHighestVictory(match) {
        this._updateExtremeMatch(match, true);
    }

    checkHighestLoss(match) {
        this._updateExtremeMatch(match, false);
    }

    //award a club a trophy
    addTrophy(trophyName,season){
        //add trophy to the clubs trophy list:
        if (!this.trophies[trophyName]) {
            this.trophies[trophyName] = [];
        }
        this.trophies[trophyName].push((season-1)+"/"+season);


        //add club to trophies club/winners list:
        if (!trophyWinners[trophyName]) {
            trophyWinners[trophyName] = [];
        }
        trophyWinners[trophyName].push([this.name, season]);
    }

    //get trophy count
    getTrophyCount(trophyName) {
        return this.trophies[trophyName] ? this.trophies[trophyName].length : 0;
    }

    //get all trophies, sorted by importance
    getAllTrophies() {
        return Object.entries(this.trophies)
            .map(([name, seasons]) => ({
                name,
                count: seasons.length,
                seasons,
                ...trophyTypes[name] // Merge with trophy type info
            }))
            .sort((a, b) => a.priority - b.priority);
    }

    updateRatingByLeagueDevelopment(league) {
        const history = this.historicalPositions[league.name];
        if (!history || history.length === 0) return;

        const N = league.clubs.length;
        if (N <= 1) return;

        const currentPos = history[history.length - 1];
        const K = ratingKFactor(league.level);

        // Normalized delta: +0.5 for champion, -0.5 for last place, ~0 for mid-table.
        // Zero-sum across all clubs in the league — rating gained by overperformers
        // equals rating lost by underperformers, so no systemic inflation/deflation.
        const midTable = (N + 1) / 2;
        const delta = (midTable - currentPos) / (N - 1);
        const change = Math.round(K * delta);

        // 0.5% annual decay counters the net inflation from cup wins (which add
        // points with no corresponding loss). At 1000 rating this is -5/season.
        const decayed = Math.round(this.hardcodedRating * 0.995);
        this.hardcodedRating = Math.max(100, decayed + change);

        if (debug_log_everything) {
            console.log(`${this.name}: pos ${currentPos}/${N} in ${league.name} → ${change >= 0 ? '+' : ''}${change} (now ${this.hardcodedRating})`);
        }
    }
}

class League {
    constructor(name, clubs = [], matchLimit = 0, promotePositions = [],promotePlayoffs=[],relegatePositions=[],relegatePlayoffs=[],CLPositions=[],ELPositions=[],CoLPositions=[],association="FIFA",level=1,hasChampion=true,terms = 2,playable = true,knockoutTeams = 0) {
        this.name = name; //whats it called (e.g.: "Premier League")
        this.clubs = clubs; //list of all participating clubs
        if(this.name != "Champions League" && this.name != "Europa League" && this.name != "Conference League") this.sortedClubs = this.init_sortedClubs(clubs); //all clubs of the league, but in order they are shown in tabel (is not done for uefa leagues cuz they are populated later on)
        this.matches = [];
        //who gets relegated/promoted
        this.promotePositions = promotePositions;
        this.promotePlayoffs = promotePlayoffs;
        this.relegatePositions = relegatePositions;
        this.relegatePlayoffs = relegatePlayoffs;
        //what association and what level the league is, used for promotion and relegation
        this.association = association;
        this.level = level; //the higher the level, the lower the league -> Bundesliga.level=1  2.Bundesliga.level=2
        //who qualifies for Champions-, Euro- and Conferenceleague
        this.CLPositions = CLPositions;
        this.ELPositions = ELPositions;
        this.CoLPositions = CoLPositions;
        //kann man meister werden
        this.hasChampion = hasChampion;
        //Hin und rückrunden
        this.terms = terms;
        this.crntweek = 0; //tracks what week we are in (spieltag)
        this.lastShownMatchIndex = 0;
        //for uefa cups
        //the number of teams that will qualify for the knockout stage (if 0, behaves like a normal league)
        this.knockoutTeams = knockoutTeams;
        this.knockoutTeamsList = [];
        this.isInKnockoutPhase = false;
        this.knockoutRounds = [];

        this.matchLimit = matchLimit; //the max amnt of games each club gonna play, no matter, if they didnt play every other team (will go over this limit if terms is not 1)
        if(this.matchLimit <=0) this.matchLimit = 999999; //so if 0 is input that means there is no limit at all

        this.matchplan = this.generateMatchplan(); //array: [Spieltag][Spiel] --> e.g.: [7][2] = Spieltag 8, Spiel 3
        this.matchesThisSeason = this.matchplan.length;
        this.matchdaysThisSeason = Math.floor(this.matchesThisSeason / (this.clubs.length / 2))
        if(this.knockoutTeams>0) this.matchdaysThisSeason+=logBase2(this.knockoutTeams);
        //console.log(this.name+": "+this.matchdaysThisSeason);
        this.matchdaysPlayed = 0;
        
        //if the league can be played (or only simulated, used for lower divisions, so all playbable leagues can relegate clubs)
        this.playable = playable;

        //init league stats for all clubs (is not done for uefa leagues cuz they are populated later on)
        if(this.name != "Champions League" && this.name != "Europa League" && this.name != "Conference League"){
            clubs.forEach(club => {
                club.initializeLeagueStats(this.name);
                club.currentLeagueLevel = this.level;
            })
        }

    }

    addMatch(match) {
        this.matches.push(match);
    }

    updateStats(sortedClubs){
        this.sortedClubs = sortedClubs;

        let currentPos = 1;
        sortedClubs.forEach(club => {
            let clubObj = findClubObjByName(club.name);

            if (!clubObj.seasonalPositions[this.name]) {
                clubObj.seasonalPositions[this.name] = [];
            }

            clubObj.seasonalPositions[this.name].push(currentPos);
            currentPos+=1;
        })
    }

    getSortedClubs(){
        return this.sortedClubs;
    }

    init_sortedClubs(clubs){
        const sortedClubs = clubs.map(club => ({
            name: club.name,
            points: 0,
            goaldif: 0,
            goals: 0,
            conceded: 0,
            wins: 0,
            draws: 0,
            losses: 0
        }));

        return sortedClubs;
    }

    generateMatchplan(totalRounds = this.clubs.length - 1){
        if(totalRounds>this.matchLimit) totalRounds = this.matchLimit; //limits the games
        let clubs = [...this.clubs]; //creates a copy of the clubs array
        clubs = clubs.sort((a,b)=>0.5-Math.random());//shuffles the array, so the matchplan will be unique for everyone.
        let matchplan = [];
        const matchesPerRound = clubs.length / 2;

        for (let round = 0; round < totalRounds; round++) { //every round is one matchday
            const roundMatches = [];
    
            for (let match = 0; match < matchesPerRound; match++) { //runs through every match on each matchday
                let home,away;
                if(Math.random() < 0.5){
                    home = clubs[match];
                    away = clubs[clubs.length - 1 - match];
                }
                else{
                    home = clubs[clubs.length - 1 - match];
                    away = clubs[match];
                }
    
                if (home !== null && away !== null) {
                    roundMatches.push([home, away]);
                }
            }
    
            //Rotate teams, keeping the first team fixed
            clubs.splice(1, 0, clubs.pop());
    
            //Add the current round to the matchplan
            matchplan.push(...roundMatches); //pushes the array CONTENT into the array not the array itself (like array.concat())
        }

        //add second (and potentially 3rd,4th...) term with reversed home and away teams
        let matchplanCopy = [...matchplan];//copy of original match plan to keep reference
        for(let i = 1; i < this.terms; i++) {
            let termMatches = (i % 2 === 0)
                ? matchplanCopy  //for even terms use original order
                : matchplanCopy.map(match => [...match].reverse()); //for odd terms, use reversed order
            matchplan = [...matchplan, ...termMatches];//append term to matchplan
        }

        //@UEFA, add knockout stage. we dont know which teams qualified yet so this is a placeholder.
        //this means we have to update the teams whenever the previous matchday was finished (first time after the 8. matchday, then after every knockout matchday)
        if(this.knockoutTeams > 0){
            //get the amnt of rounds. should be the number of teams with log 2, if my math doesnt stand corrected
            let knockoutRounds = logBase2(this.knockoutTeams);
            let projectedTeamsLeft = this.knockoutTeams;
            let knockoutMatches = [];
            for(let i = 0; i < knockoutRounds; i++){
                for(let j = 0; j < projectedTeamsLeft / 2; j++){
                    knockoutMatches.push([null,null])
                }
                projectedTeamsLeft = projectedTeamsLeft / 2;
            }
            matchplan = [...matchplan, ...knockoutMatches];
        }

        return matchplan;
    }

    replaceClub(oldClub,newClub){
        if (!oldClub || !newClub) {
            if(debug_log_everything)console.warn(this.name+": Ignored invalid club replacement");
            return false;
        }
        const index = this.clubs.indexOf(oldClub);
        if (index === -1 || this.clubs.some(c => c.name === newClub.name)) {
            if(debug_log_everything)console.warn(this.name+": Could not replace "+oldClub.name + " with "+newClub.name);
            return false;
        }
        this.clubs[index] = newClub;
        newClub.initializeLeagueStats(this.name);
        newClub.currentLeagueLevel = this.level;
        this.matchplan = this.generateMatchplan();//this line probably should be done somewhere else later
        this.sortedClubs = this.init_sortedClubs(this.clubs);//so should this
        if(debug_log_everything)console.log(this.name+": Replaced "+oldClub.name + " with "+newClub.name);
        return true;
    }

    removeClub(club){
        const index = this.clubs.indexOf(club);
        if (index === -1) {
            if(debug_log_everything)console.warn(this.name+": Could not remove "+club?.name);
            return false;
        }
        this.clubs.splice(index,1);
        this.matchplan = this.generateMatchplan();//this line probably should be done somewhere else later
        this.sortedClubs = this.init_sortedClubs(this.clubs);//so should this
        if(debug_log_everything)console.log(this.name+": Removed "+club.name);
        return true;
    }

    addClub(club){
        if (!club || this.clubs.some(c => c.name === club.name)) {
            if(debug_log_everything)console.warn(this.name+": Ignored duplicate club "+(club?.name));
            return false;
        }
        this.clubs.push(club);
        club.initializeLeagueStats(this.name);
        club.currentLeagueLevel = this.level;
        this.matchplan = this.generateMatchplan();//this line probably should be done somewhere else later
        this.sortedClubs = this.init_sortedClubs(this.clubs);//so should this
        if(debug_log_everything)console.log(this.name+": Added "+club.name);
        return true;
    }

    fullSimulation(randomness) { // randomness param kept for API compatibility
        const N = this.clubs.length;
        if (N < 2) return this.clubs.map(club => ({ weightedClub: club }));

        const pts = new Array(N).fill(0);
        const gd  = new Array(N).fill(0);

        // Simulate a proper home-and-away round-robin using the same Poisson model
        // as simulateMatch — ensures loaded and unloaded leagues behave consistently.
        // For leagues with terms=4 we run two full double round-robins.
        const rounds = Math.max(1, Math.ceil(this.terms / 2));
        for (let r = 0; r < rounds; r++) {
            for (let i = 0; i < N; i++) {
                for (let j = 0; j < N; j++) {
                    if (i === j) continue;
                    const { homeGoals: hG, awayGoals: aG } = simulateMatchGoals(
                        this.clubs[i].hardcodedRating,
                        this.clubs[j].hardcodedRating
                    );
                    gd[i] += hG - aG;
                    gd[j] += aG - hG;
                    if (hG > aG)      { pts[i] += 3; }
                    else if (hG < aG) { pts[j] += 3; }
                    else              { pts[i] += 1; pts[j] += 1; }
                }
            }
        }

        return this.clubs
            .map((club, i) => ({ weightedClub: club, points: pts[i], gd: gd[i] }))
            .sort((a, b) => b.points - a.points || b.gd - a.gd);
    }
}

function getCupRoundLabel(teamCount) {
    if (teamCount === 2) return "Final";
    if (teamCount === 4) return "Semi-Finals";
    if (teamCount === 8) return "Quarter-Finals";
    return `Round of ${teamCount}`;
}

class Cup{
    constructor(name,clubs = [], HasThirdPlace = false, country = "World"){
        this.name = name;
        this.clubs = clubs;
        if(!isPowerOfTwo(this.clubs.length) || this.clubs.length < 2) console.warn(`Cup ${this.name} has ${this.clubs.length} participants.`);
        this.remainingClubs = [...this.clubs];
        this.HasThirdPlace = HasThirdPlace; //yep, this does absolutely nothing but nice to store it anyways :D
        this.country = country;
        this.matches = [];
        this.rounds = [];
        this.totalRounds = this.calculateRounds();
        this.matchplan = [];
        this.crntweek = 0;

        this.drawNewRound();
    }

    calculateRounds(){
        //Calculate the number of rounds based on the number of clubs
        if(isPowerOfTwo(this.clubs.length) && this.clubs.length >= 2){
            return logBase2(this.clubs.length);
        }
        else throw new Error(`Cup ${this.name} has an invalid number of participants. (${this.clubs.length})`);
    }

    drawNewRound(){
        this.matchplan = [];
        let clubsToDraw = [...this.remainingClubs]; //copy remaining clubs
        clubsToDraw = clubsToDraw.sort((a,b)=>0.5-Math.random());//randomize it
        if(isPowerOfTwo(clubsToDraw.length)){
            let gamesThisRound = clubsToDraw.length/2;

            for (let i = 0; i < gamesThisRound; i++) {
                const homeClub = clubsToDraw.pop();
                const awayClub = clubsToDraw.pop();
                this.matchplan.push([homeClub,awayClub]);
            }
        }
        else throw new Error(`Cup ${this.name} has an invalid number of remaining participants.`);
    }

    resetCup(){//rebuild the field from the current league compositions so promotions/relegations are reflected
        const freshClubs = (typeof buildCupParticipants === "function") ? buildCupParticipants(this.name) : null;
        if (freshClubs && freshClubs.length > 1) {
            this.clubs = freshClubs;
        }
        this.remainingClubs = [...this.clubs];
        this.matches = [];
        this.rounds = [];
        this.totalRounds = this.calculateRounds();
        this.matchplan = [];
        this.crntweek = 0;

        this.drawNewRound();
    }

    // Silently simulate the entire cup for unloaded (background) cups.
    // Uses the same Poisson model as simulateMatch/fullSimulation on League.
    // Draws result in extra time are resolved by a rating-weighted coin flip (penalties).
    fullSimulation() {
        while (this.remainingClubs.length > 1) {
            const winners = [];
            const roundMatches = [];
            const roundLabel = getCupRoundLabel(this.remainingClubs.length);

            for (const [home, away] of this.matchplan) {
                const rH = home.hardcodedRating;
                const rA = away.hardcodedRating;
                const { homeGoals: hG, awayGoals: aG } = simulateMatchGoals(rH, rA);

                let winner;
                let penalties = false;
                if      (hG > aG) winner = home;
                else if (aG > hG) winner = away;
                else {
                    winner = Math.random() < (rH / (rH + rA)) ? home : away;
                    penalties = true;
                }

                winners.push(winner);
                roundMatches.push({ home, away, homeGoals: hG, awayGoals: aG, winner, penalties });
            }
            this.rounds.push({ label: roundLabel, matches: roundMatches });
            this.remainingClubs = winners;
            if (this.remainingClubs.length > 1) this.drawNewRound();
        }

        if (this.remainingClubs.length === 1) {
            const winner = this.remainingClubs[0];
            winner.addTrophy(`${this.name} Winner`, currentYear + 1);
            winner.hardcodedRating += 8;
            console.log(`[Auto-sim] ${winner.name} wins ${this.name}`);
        }
    }

    async roundFinished(){
        const teamInputs = document.querySelectorAll('.teamInput');
        const goalInputs = document.querySelectorAll('.goalInput');

        const clubsToKickOut = [];
        const roundMatches = [];
        const roundLabel = getCupRoundLabel(this.remainingClubs.length);

        for (let i = 0; i < teamInputs.length; i += 2) {
            const name_homeClub = teamInputs[i].value;
            const name_awayClub = teamInputs[i + 1].value;
            const homeClub = findClubObjByDisplayName(name_homeClub);
            const awayClub = findClubObjByDisplayName(name_awayClub);
            const homeGoals = parseInt(goalInputs[i].value);
            const awayGoals = parseInt(goalInputs[i + 1].value);

            if(homeClub===undefined || awayClub===undefined){
                throw new Error(`One or both clubs (${name_homeClub}, ${name_awayClub}) not found in dClubs.`);
            }
            if(homeGoals<0 || awayGoals<0){
                throw new Error("Goals cannot be negative.");
            }
            if(isNaN(homeGoals) || isNaN(awayGoals)){
                throw new Error("Goals cannot be empty.");//also throws when goals entered ar not an int
            }

            let winner;
            let penalties = false;
            if(homeGoals>awayGoals){
                winner = homeClub;
                clubsToKickOut.push(awayClub);
            }
            else if(homeGoals<awayGoals){
                winner = awayClub;
                clubsToKickOut.push(homeClub);
            }
            else {
                penalties = true;
                winner = await new Promise((resolve) => {
                    createPopup(
                        this.name,
                        "Who wins in Penalty Shootout?",
                        2,
                        [homeClub.displayName, awayClub.displayName],
                        [
                            () => resolve(homeClub),
                            () => resolve(awayClub),
                        ]
                    );
                });
                clubsToKickOut.push(winner === homeClub ? awayClub : homeClub);
                closePopup();
            }

            roundMatches.push({ home: homeClub, away: awayClub, homeGoals, awayGoals, winner, penalties });
        }

        this.rounds.push({ label: roundLabel, matches: roundMatches });

        clubsToKickOut.forEach(clubb => {
            this.remainingClubs = this.remainingClubs.filter(club => club !== clubb);
        });

        if(isPowerOfTwo(this.remainingClubs.length) && this.remainingClubs.length>=2){
            this.drawNewRound();
            document.getElementById("LeagueTable").style.display = "block";
            if(debug_log_everything)console.log("CALL A");
            matchesCalculated(this,false);
        }
        else if(this.remainingClubs.length === 1){
            const winner = this.remainingClubs[0];
            winner.addTrophy(`${this.name} Winner`, currentYear+1);
            console.log(this.remainingClubs[0].name + " wins the cup!");
            //give rating upgrade to winner #rating_update
            this.remainingClubs[0].hardcodedRating += 8;
            document.getElementById("LeagueTable").style.display = "block";
            if(debug_log_everything)console.log("CALL B");
            matchesCalculated(this,false);
        }
        else throw new Error("Cup has an invalid number of clubs left!");
    }
}

class Match {
    constructor(homeClub, awayClub, homeGoals, awayGoals, leagueName, played = false) {
        this.homeClub = homeClub;
        this.awayClub = awayClub;
        this.homeGoals = homeGoals;
        this.awayGoals = awayGoals;
        this.played = played;
        
        // Find and assign the league object from the predefined list
        this.league = dLeagues.find(leagueObj => leagueObj.name === leagueName);
        
        // Add match to the league if found
        if (this.league) {
            this.league.addMatch(this);
            this.homeClub.addMatch(this);
            this.awayClub.addMatch(this);
        } else {
            console.warn("League not found for match: ", this);
        }
    }

    handleMatch() {
        //check if leagueStats is initialized for home club
        if (!Array.isArray(this.homeClub.leagueStats[this.league.name])) {
            this.homeClub.leagueStats[this.league.name] = [0, 0, 0, 0, 0, 0]; // [points, goalsFor, goalsAgainst,wins,draws,losses]
        }
    
        //check if leagueStats is initialized for away club
        if (!Array.isArray(this.awayClub.leagueStats[this.league.name])) {
            this.awayClub.leagueStats[this.league.name] = [0, 0, 0, 0, 0, 0]; // [points, goalsFor, goalsAgainst,wins,draws,losses]
        }
        //determine result and update points
        if (this.homeGoals > this.awayGoals) {
            this.homeClub.leagueStats[this.league.name][0] += 3;// Home club wins
            this.homeClub.leagueStats[this.league.name][3] += 1;
            this.awayClub.leagueStats[this.league.name][5] += 1;
            
            this.homeClub.checkHighestVictory(this);
            this.awayClub.checkHighestLoss(this);

            this.homeClub.totalVictories +=1;
            this.awayClub.totalDefeats +=1;

        } else if (this.homeGoals < this.awayGoals) {
            this.awayClub.leagueStats[this.league.name][0] += 3;//Away club wins
            this.awayClub.leagueStats[this.league.name][3] += 1;
            this.homeClub.leagueStats[this.league.name][5] += 1;

            this.homeClub.checkHighestLoss(this);
            this.awayClub.checkHighestVictory(this);

            this.homeClub.totalDefeats +=1;
            this.awayClub.totalVictories +=1;

        } else {
            this.homeClub.leagueStats[this.league.name][0] += 1;//Draw
            this.awayClub.leagueStats[this.league.name][0] += 1;
            this.homeClub.leagueStats[this.league.name][4] += 1;
            this.awayClub.leagueStats[this.league.name][4] += 1;

            this.homeClub.totalDraws+=1;
            this.awayClub.totalDraws+=1;
        }
        //add the goals
        this.homeClub.leagueStats[this.league.name][1] += this.homeGoals;
        this.homeClub.leagueStats[this.league.name][2] += this.awayGoals;
        this.awayClub.leagueStats[this.league.name][1] += this.awayGoals;
        this.awayClub.leagueStats[this.league.name][2] += this.homeGoals;

        //add stats
        this.homeClub.totalGoals += this.homeGoals;
        this.awayClub.totalGoals += this.awayGoals;
        this.homeClub.totalMatches += 1;
        this.awayClub.totalMatches += 1;

        this.played = true;
    }
}

class Calendar{
    constructor(Leagues = []){
        this.partakingLeagues = Leagues;
        this.Calendar = this.initCalendar();
        this.calendarIndex = 0;
    }
      
      initCalendar() {
        if(this.partakingLeagues.length == 0) return [];
        const leagues = this.partakingLeagues.map(league => ({
            name: league.name,
            matchdays: league.matchdaysThisSeason,
        }));
        // console.log(leagues);
        const calendar = [];
        let leaguesLeft = leagues.length;
        
        //find lowest number of matchdays
        const minMatchdays = Math.min(...leagues.map(league => league.matchdays));
        
        //add the first "minMatchdays" of each league to the calendar BUT save a list of all matchdays that were not used
        for (let i = 0; i < minMatchdays; i++) {
          leagues.forEach(league => {
            if (league.matchdays > 0) {
              calendar.push(league);
              league.matchdays--;
              if(league.matchdays == 0) leaguesLeft-=1;
            }
          });
        }

        //add the remaining matchdays to the calendar at a random position
        //for (let i = 0; i < minMatchdays; i++) { // @future erik: lol u cant just put minMatchdays here too. (i just copy pasted it for now) (wont work later) @past erik: i am future erik and i wanna kill u for not just implementing this correctly, i just spent 3h debugging bcs of this u bastard
        while (leaguesLeft > 0) {
            console.log("Loop Iteration - leaguesLeft:", leaguesLeft);
            
            let didSomething = false; // Track if anything changed

            console.log(leagues);
        
            leagues.forEach(league => {
                if (league.matchdays > 0) {
                    console.log(`Processing league: ${league.name}, matchdays left: ${league.matchdays}`);
                    
                    const randomIndex = Math.floor(Math.random() * calendar.length);
                    calendar.splice(randomIndex, 0, league);
                    league.matchdays--;
                    didSomething = true;
        
                    if (league.matchdays === 0) {
                        leaguesLeft--;
                        console.log(`League ${league.name} finished. leaguesLeft: ${leaguesLeft}`);
                    }
                }
            });
        
            if (!didSomething) {
                console.error("⚠️ Infinite Loop Detected: No changes happening!");
                break;
            }
        }

        //update the calendar to only return league names not objects
        for (let i = 0; i < calendar.length; i++) {
          calendar[i] = calendar[i].name;
        }
        
      
        return calendar;
      }

      getRemaining(){
        return this.Calendar.length - this.calendarIndex;
      }

      spreadIntoCalendar(name,matchdays){
        let gameInterval = Math.floor(this.getRemaining() / matchdays);

        for (let i = 1; i<=matchdays;i++){
            let index = this.calendarIndex + gameInterval * i;
            this.Calendar.splice(index,0,name);
        }
      }
}

class SeasonManager {
    constructor() {
    }

    recordHistoricalPositions() {
        dLeagues.forEach(league => {
            const seenClubs = new Set();
            league.clubs.forEach(club => {
                // Guard against legacy saves where the same club can exist in two leagues.
                if (seenClubs.has(club.name)) return;
                seenClubs.add(club.name);

                if (!club.historicalPositions[league.name]) {
                    club.historicalPositions[league.name] = [];
                }
                let posAtSeasonEnd = club.seasonalPositions[league.name]
                    ? club.seasonalPositions[league.name][club.seasonalPositions[league.name].length - 1]
                    : league.sortedClubs.findIndex(c => c.name === club.name) + 1;
                if (!(posAtSeasonEnd >= 1)) posAtSeasonEnd = league.clubs.length;

                club.historicalPositions[league.name].push(posAtSeasonEnd);

                if (league.association != "UCL" && league.association != "UEL" && league.association != "UCoL") {
                    club.historicalPositionsMainLeague.push([league.level, posAtSeasonEnd]);
                }
            });
        });
    }

    groupLeaguesByAssociation() {
        const leaguesByAssociation = {};
        dLeagues.forEach(league => {
            if (!leaguesByAssociation[league.association]) {
                leaguesByAssociation[league.association] = [];
            }
            leaguesByAssociation[league.association].push(league);
        });
        for (const association in leaguesByAssociation) {
            leaguesByAssociation[association].sort((a, b) => a.level - b.level);
        }
        return leaguesByAssociation;
    }

    awardLeagueChampion(league) {
        if (!league.hasChampion || league.sortedClubs.length === 0) return;
        const champion = this.getClubFromPosition(league, 1);
        if (champion) {
            console.log("%c" + league.name + " Champion: " + champion.name, "color:green");
            champion.addTrophy(`${league.name} Champion`, currentYear);
        }
    }

    applyPromotionsAndRelegations(currentLeague, higherLeague, lowerLeague, clubsToPromote, clubsToRelegate) {
        if (clubsToPromote.length > 0 && higherLeague) {
            console.log("%c" + currentLeague.name + " Promotion:", "color:cornflowerblue");
            // Cap rating at the 40th percentile of the higher league to prevent chain promotions
            const higherRatings = higherLeague.clubs.map(c => c.hardcodedRating).sort((a, b) => a - b);
            const promotionCap = higherRatings[Math.floor(higherRatings.length * 0.40)] ?? Infinity;
            clubsToPromote.forEach(club => {
                console.log(club.name);
                currentLeague.removeClub(club);
                higherLeague.addClub(club);
                club.hardcodedRating = Math.min(club.hardcodedRating + 15, promotionCap);
                club.justGotPromoted = true;
            });
        }

        if (clubsToRelegate.length > 0 && lowerLeague) {
            console.log("%c" + currentLeague.name + " Relegation:", "color:cornflowerblue");
            clubsToRelegate.forEach(club => {
                console.log(club.name);
                currentLeague.removeClub(club);
                lowerLeague.addClub(club);
                club.hardcodedRating -= 16;
                club.justGotRelegated = true;
            });
        }
    }

    updateEndOfSeasonRatings() {
        dLeagues.forEach(league => {
            league.clubs.forEach(club => {
                const isDomestic = league.association != "UCL" && league.association != "UEL" && league.association != "UCoL";
                if (isDomestic && !club.justGotPromoted && !club.justGotRelegated) {
                    club.updateRatingByLeagueDevelopment(league);
                }
                club.justGotPromoted = false;
                club.justGotRelegated = false;
            });
        });
    }

    async handleSeasonTransition() {
        const leagueStandings = {};
        dLeagues.forEach(league => {
            leagueStandings[league.name] = [...league.sortedClubs];
        });

        this.recordHistoricalPositions();

        const leaguesByAssociation = this.groupLeaguesByAssociation();
        for (const association in leaguesByAssociation) {
            const sortedLeagues = leaguesByAssociation[association];
            for (let i = 0; i < sortedLeagues.length; i++) {
                const currentLeague = sortedLeagues[i];
                const lowerLeague = sortedLeagues[i + 1];
                const higherLeague = sortedLeagues[i - 1];

                currentLeague.sortedClubs = leagueStandings[currentLeague.name];
                this.awardLeagueChampion(currentLeague);

                const clubsToRelegate = this.getClubsToRelegate(currentLeague);
                const clubsToPromote = this.getClubsToPromote(currentLeague);
                await this.handlePlayoffs(currentLeague, lowerLeague, higherLeague);
                this.applyPromotionsAndRelegations(currentLeague, higherLeague, lowerLeague, clubsToPromote, clubsToRelegate);
            }
        }

        this.updateEndOfSeasonRatings();
        this.resetLeagueStats();
        dTournaments.forEach(cup => cup.resetCup());

        return 1;
    }

    async handlePlayoffs(currentLeague, lowerLeague, higherLeague) {
        // Relegation playoffs (current league vs lower league)
        if (currentLeague.relegatePlayoffs?.length > 0 && lowerLeague) {
            for (const position of currentLeague.relegatePlayoffs) {
                const clubA = this.getClubFromPosition(currentLeague, position);
                const clubB = this.getClubFromPosition(lowerLeague, lowerLeague.promotePlayoffs[0]);

                let winner;
                
                if (clubA && clubB) {
                    console.log("PLAYOFFS BETWEEN " + clubA.name + "("+currentLeague.name+") AND " + clubB.name + "("+lowerLeague.name+")");
                    //if either current or lower league is in loadedLeagues, run decidePlayoffWinner else choose random winner
                    if( loadedLeagues.includes(currentLeague) || loadedLeagues.includes(lowerLeague) ) {
                        winner = await this.decidePlayoffWinner(
                            `${clubA.name}`,
                            `${clubB.name}`,
                            "Relegation Playoff"
                        ); 
                    } else {
                        console.log("random");
                        const randomWinner = Math.random() < (clubA.hardcodedRating / (clubA.hardcodedRating + clubB.hardcodedRating)) ? clubA.name : clubB.name;
                        winner = randomWinner;
                    }
                    
                    if (winner === clubA.name) {
                        console.log("%c"+clubA.name + " won the playoffs.","color:cyan");
                        closePopup();
                    } else {
                        // Cap at 40th percentile of current league before moving clubs
                        const clRatings = currentLeague.clubs.map(c => c.hardcodedRating).sort((a,b) => a-b);
                        const playoffCap = clRatings[Math.floor(clRatings.length * 0.40)] ?? Infinity;

                        currentLeague.removeClub(clubA);
                        lowerLeague.addClub(clubA);
                        currentLeague.addClub(clubB);
                        lowerLeague.removeClub(clubB);

                        //give the promoting club a rating upgrade, as e.g. new sponsors might be interested in it or whatever #rating_update
                        clubB.hardcodedRating = Math.min(clubB.hardcodedRating + 15, playoffCap);
                        clubB.justGotPromoted = true;
                        //give the relegated club a rating downgrade, as e.g. players leave, sponsors jump off or whatever #rating_update
                        clubA.hardcodedRating-=16;
                        clubA.justGotRelegated = true;
                        
                        console.log("%c"+clubB.name + " won the playoffs. " + clubA.name + " was relegated.","color:cyan")
                        closePopup();
                    }
                }
            }
        }
    }

    async decidePlayoffWinner(clubAName, clubBName) {
        return new Promise((resolve) => {
            createPopup(
                "Relegation Playoffs: " + clubAName + " vs " + clubBName,
                "Who wins the playoff?",
                2,
                [clubAName, clubBName],
                [
                    () => resolve(clubAName),
                    () => resolve(clubBName)
                ]
            );
        });
    }

    getClubFromPosition(league, position) {
        if (!league || position < 1 || position > league.sortedClubs.length) return null;
        const clubName = league.sortedClubs[position - 1]?.name;
        return league.clubs.find(c => c.name === clubName);
    }

    // Rest of the SeasonManager class methods remain unchanged
    getClubsToRelegate(league) {
        const sortedClubs = [...league.sortedClubs];
        const clubsToRelegate = [];
    
        league.relegatePositions.forEach(position => {
            const clubName = sortedClubs[position - 1]?.name;
    
            // Only log when clubName is undefined or invalid
            if (!clubName) {
                console.error('Error: Club name is undefined at position in relegatePositions:', position);
                return;  // Skip processing for this position if clubName is invalid
            }
    
            const club = league.clubs.find(c => c.name === clubName);
            
            // Only log if the club is not found
            if (!club) {
                console.error('Error: Club not found in league.clubs for name:', clubName);
                return;  // Skip processing for this position if club is not found
            }
    
            clubsToRelegate.push(club);
        });
    
        return clubsToRelegate;
    }
    

    getClubsToPromote(league) {
        const sortedClubs = [...league.sortedClubs];
        const clubsToPromote = [];

        league.promotePositions.forEach(position => {
            const clubName = sortedClubs[position - 1].name;
            const club = league.clubs.find(c => c.name === clubName);
            if (club) clubsToPromote.push(club);
        });

        return clubsToPromote;
    }

    resetLeagueStats() {
        dLeagues.forEach(league => {
            league.isInKnockoutPhase=false;
            league.knockoutRounds = [];

            league.matches = [];
            league.crntweek = 0;
            league.lastShownMatchIndex = 0;
            league.matchdaysPlayed = 0;
            league.sortedClubs = league.init_sortedClubs(league.clubs);
            league.matchplan = league.generateMatchplan();
            

            league.clubs.forEach(club => {
                club.matches = [];
                club.seasonalPositions = {};
                club.leagueStats = {};
                club.initializeLeagueStats(league.name);
            });
        });
    }
}


async function readMatchInputsFromDOM(league) {
    const leagueName = league.name;
    const todaysMatches = [];
    const todaysWinnerNames = [];
    const container = document.getElementById("inputContainer");

    for (const innerContainer of container.children) {
        if (innerContainer.tagName !== 'DIV') continue;

        const homeClubName = innerContainer.children[0].value;
        const awayClubName = innerContainer.children[3].value;
        const homeGoals = parseInt(innerContainer.children[1].value);
        const awayGoals = parseInt(innerContainer.children[4].value);

        const homeClub = findClubObjByDisplayName(homeClubName);
        const awayClub = findClubObjByDisplayName(awayClubName);
        if (!homeClub || !awayClub) {
            throw new Error(`One or both clubs (${homeClubName}, ${awayClubName}) not found in dClubs or pools.`);
        }
        if (!league.clubs.includes(homeClub) || !league.clubs.includes(awayClub)) {
            throw new Error(`One or both clubs (${homeClubName}, ${awayClubName}) are not in the ${leagueName} league.`);
        }
        if (homeGoals < 0 || awayGoals < 0) {
            throw new Error("Goals cannot be negative.");
        }
        if (isNaN(homeGoals) || isNaN(awayGoals)) {
            throw new Error("Goals cannot be empty.");
        }

        if (homeGoals > awayGoals) {
            todaysWinnerNames.push(homeClub.name);
        } else if (homeGoals < awayGoals) {
            todaysWinnerNames.push(awayClub.name);
        } else if (league.isInKnockoutPhase) {
            const winner = await new Promise((resolve) => {
                createPopup(
                    leagueName,
                    "Who wins in Penalty Shootout?",
                    2,
                    [homeClub.displayName, awayClub.displayName],
                    [() => resolve(homeClub), () => resolve(awayClub)]
                );
            });
            todaysWinnerNames.push(winner.name);
            closePopup();
        }

        todaysMatches.push(new Match(homeClub, awayClub, homeGoals, awayGoals, leagueName));
    }

    return { todaysMatches, todaysWinnerNames };
}

function sortLeagueClubs(league) {
    const leagueName = league.name;
    return league.clubs.map(club => ({
        name: club.name,
        points: club.leagueStats[leagueName][0],
        goaldif: club.leagueStats[leagueName][1] - club.leagueStats[leagueName][2],
        goals: club.leagueStats[leagueName][1],
        conceded: club.leagueStats[leagueName][2],
        wins: club.leagueStats[leagueName][3],
        draws: club.leagueStats[leagueName][4],
        losses: club.leagueStats[leagueName][5]
    })).sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.goaldif !== a.goaldif) return b.goaldif - a.goaldif;
        if (b.goals !== a.goals) return b.goals - a.goals;
        if (b.conceded !== a.conceded) return a.conceded - b.conceded;
        if (b.wins !== a.wins) return b.wins - a.wins;
        return a.losses - b.losses;
    });
}

function advanceKnockoutPhase(league, sortedClubs, todaysWinnerNames, todaysMatches = []) {
    if (league.knockoutTeams <= 0) return;

    if (league.matchLimit === league.crntweek + 1 && !league.isInKnockoutPhase) {
        console.log(league.name + " knockout phase started");
        league.isInKnockoutPhase = true;
        league.knockoutRounds = [];

        const topTeams = sortedClubs.slice(0, league.knockoutTeams);
        league.knockoutTeamsList = topTeams.map(team => team.name);
        topTeams.sort(() => Math.random() - 0.5);
        const matchplanIndex = (league.crntweek + 1) * league.clubs.length / 2;
        for (let i = 0; i < league.knockoutTeams / 2; i++) {
            league.matchplan[matchplanIndex + i] = [topTeams[i], topTeams[league.knockoutTeams - i - 1]];
        }
        return;
    }

    if (!league.isInKnockoutPhase) return;

    if (todaysMatches.length > 0) {
        const roundLabel = getCupRoundLabel(todaysMatches.length * 2);
        const roundMatches = todaysMatches.map((m, idx) => {
            const winnerName = todaysWinnerNames[idx];
            const winner = winnerName ? findClubObjByName(winnerName) : null;
            return {
                home: m.homeClub,
                away: m.awayClub,
                homeGoals: m.homeGoals,
                awayGoals: m.awayGoals,
                winner,
                penalties: m.homeGoals === m.awayGoals
            };
        });
        league.knockoutRounds = league.knockoutRounds || [];
        league.knockoutRounds.push({ label: roundLabel, matches: roundMatches });
    }

    console.log("okay so we just played a knockout round for " + league.name);
    const advancingTeams = todaysWinnerNames;
    league.knockoutTeamsList = [...advancingTeams];
    advancingTeams.sort(() => Math.random() - 0.5);

    if (debug_log_everything) {
        console.log("Advancing Teams:", advancingTeams);
    }

    if (advancingTeams.length === 1) {
        const leagueChampion = findClubObjByName(advancingTeams[0]);
        leagueChampion.addTrophy(`${league.name} Winner`, currentYear + 1);
        if (league.name == "Champions League") leagueChampion.hardcodedRating += 25;
        else if (league.name == "Europa League") leagueChampion.hardcodedRating += 18;
        else leagueChampion.hardcodedRating += 12;
        console.log(leagueChampion + " has won " + league.name);
    }

    let index = league.matchplan.findIndex(item => item[0] === null && item[1] === null);
    if (index < 0) index = league.matchplan.findIndex(item => item[0] === undefined && item[1] === undefined);

    for (let i = 0; i < advancingTeams.length / 2; i++) {
        league.matchplan[index + i] = [
            { name: advancingTeams[i] },
            { name: advancingTeams[advancingTeams.length - i - 1] }
        ];
    }
}

async function calculateInput() {
    const league = activeLeague;
    if (!league) {
        throw new Error(`League ${activeLeague?.name} not found.`);
    }

    const { todaysMatches, todaysWinnerNames } = await readMatchInputsFromDOM(league);
    todaysMatches.forEach(match => match.handleMatch());

    const sortedClubs = sortLeagueClubs(league);
    advanceKnockoutPhase(league, sortedClubs, todaysWinnerNames, todaysMatches);

    if (debug_console_tables || debug_log_everything) console.table(sortedClubs);
    updateTabel(sortedClubs, league);
    league.updateStats(sortedClubs);
    matchesCalculated(league);
}

function isAutoSkipped(competitionOrName) {
    const name = typeof competitionOrName === "string" ? competitionOrName : competitionOrName?.name;
    return !!name && autoSkipped.includes(name);
}

function getCompetitionByName(name) {
    return dLeagues.find(league => league.name === name) ||
           dTournaments.find(tournament => tournament.name === name);
}

// Silently play one matchday of a loaded league (used when the league is auto-skipped).
// Mirrors calculateInput() without the DOM inputs or penalty popups.
function autoSimulateLeagueMatchday(league) {
    const matchesAmntMatchday = league.isInKnockoutPhase
        ? league.knockoutTeamsList.length / 2
        : league.clubs.length / 2;
    let remainingMatches = matchesAmntMatchday;
    const todaysMatches = [];
    const todaysWinnerNames = [];

    while (remainingMatches > 0) {
        const match = league.matchplan[league.lastShownMatchIndex];
        let homeClub = null;
        let awayClub = null;
        try {
            if (!match || !match[0] || !match[1]) throw new Error("Missing match entry");
            homeClub = findClubObjByName(match[0].name);
            awayClub = findClubObjByName(match[1].name);
            if (!homeClub || !awayClub) throw new Error("Club not found");
        } catch (error) {
            if (debug_log_everything) console.error(`[Auto-skip] Error at match ${league.lastShownMatchIndex}:`, error);
            break;
        }

        league.lastShownMatchIndex += 1;
        remainingMatches -= 1;

        const { homeGoals, awayGoals } = simulateMatchGoals(homeClub.hardcodedRating, awayClub.hardcodedRating);

        if (homeGoals > awayGoals) {
            todaysWinnerNames.push(homeClub.name);
        } else if (awayGoals > homeGoals) {
            todaysWinnerNames.push(awayClub.name);
        } else if (league.isInKnockoutPhase) {
            // Auto-resolve knockout draws like a penalty shootout (weighted by rating)
            const winner = Math.random() < homeClub.hardcodedRating / (homeClub.hardcodedRating + awayClub.hardcodedRating)
                ? homeClub : awayClub;
            todaysWinnerNames.push(winner.name);
        }

        todaysMatches.push(new Match(homeClub, awayClub, homeGoals, awayGoals, league.name));
    }

    league.matchdaysPlayed += 1;

    todaysMatches.forEach(match => match.handleMatch());
    const sortedClubs = sortLeagueClubs(league);
    advanceKnockoutPhase(league, sortedClubs, todaysWinnerNames, todaysMatches);
    league.updateStats(sortedClubs);
}

// Silently play the current round of a loaded cup (used when the cup is auto-skipped).
function autoSimulateCupRound(cup) {
    if (cup.remainingClubs.length <= 1 || cup.matchplan.length === 0) return;

    const clubsToKickOut = [];
    const roundMatches = [];
    const roundLabel = getCupRoundLabel(cup.remainingClubs.length);

    for (const [homeClub, awayClub] of cup.matchplan) {
        if (!homeClub || !awayClub) continue;

        const { homeGoals, awayGoals } = simulateMatchGoals(homeClub.hardcodedRating, awayClub.hardcodedRating);
        let winner;
        let penalties = false;
        if (homeGoals > awayGoals) {
            winner = homeClub;
        } else if (awayGoals > homeGoals) {
            winner = awayClub;
        } else {
            penalties = true;
            winner = Math.random() < homeClub.hardcodedRating / (homeClub.hardcodedRating + awayClub.hardcodedRating)
                ? homeClub : awayClub;
        }

        clubsToKickOut.push(winner === homeClub ? awayClub : homeClub);
        roundMatches.push({ home: homeClub, away: awayClub, homeGoals, awayGoals, winner, penalties });
    }

    cup.rounds.push({ label: roundLabel, matches: roundMatches });
    clubsToKickOut.forEach(clubToKick => {
        cup.remainingClubs = cup.remainingClubs.filter(club => club !== clubToKick);
    });

    if (isPowerOfTwo(cup.remainingClubs.length) && cup.remainingClubs.length >= 2) {
        cup.drawNewRound();
    } else if (cup.remainingClubs.length === 1) {
        const winner = cup.remainingClubs[0];
        winner.addTrophy(`${cup.name} Winner`, currentYear + 1);
        console.log(winner.name + " wins the cup!");
        winner.hardcodedRating += 8;
    } else {
        throw new Error("Cup has an invalid number of clubs left!");
    }
}

// Shows the current calendar entry, auto-playing any auto-skipped entries until
// either a playable competition is reached or the season ends.
function enterCalendarCompetition(first = false) {
    while (true) {
        if (seasonCalendar.calendarIndex >= seasonCalendar.Calendar.length) {
            seasonOver();
            return false;
        }

        activeLeagueName = seasonCalendar.Calendar[seasonCalendar.calendarIndex];
        activeLeague = getCompetitionByName(activeLeagueName);
        if (!activeLeague) {
            throw new Error(`League/Cup ${activeLeagueName} not found.`);
        }

        if (!isAutoSkipped(activeLeague)) {
            if (activeLeague instanceof League) {
                showMatches(activeLeague.name);
                updateTabel(activeLeague.getSortedClubs(), activeLeague);
            } else {
                switchToCup(activeLeague);
            }
            switchToNextInput(first);
            return true;
        }

        if (activeLeague instanceof League) {
            autoSimulateLeagueMatchday(activeLeague);
        } else {
            autoSimulateCupRound(activeLeague);
        }

        seasonCalendar.calendarIndex += 1;
        if (seasonCalendar.calendarIndex >= seasonCalendar.Calendar.length) {
            seasonOver();
            return false;
        }
        activeLeague.crntweek += 1;
    }
}

function matchesCalculated(lastLeague,leagueDone=false) {
    if(debug_log_everything)console.log("huh")
    seasonCalendar.calendarIndex+=1;
    resetClubInfo();
    const windowDivs = document.querySelectorAll('.win95-window');
        for (let i = 0; i < windowDivs.length; i++) {
            document.body.removeChild(windowDivs[i]);
        }
    if (leagueDone) {
        //remove from loaded leagues if done
        finshedLeagues.push(lastLeague);
    }
    //check if all leagues are done
    if (seasonCalendar.calendarIndex >= seasonCalendar.Calendar.length) {
        seasonOver();
        return;
    }
    //continue if not
    lastLeague.crntweek +=1;

    const showingPlayableCompetition = enterCalendarCompetition(false);

    // every time the button was pressed, save it to local storage
    if(showingPlayableCompetition && savingEnabled) saveToStorage();
}

function createMatchInputRow(homeClub, awayClub, homeDefaultGoals = 0, awayDefaultGoals = 0) {
    const inputT1 = document.createElement("input");
    inputT1.type = "text";
    inputT1.value = homeClub.displayName;
    inputT1.disabled = true;
    inputT1.classList.add("teamInput");

    const inputG1 = document.createElement("input");
    inputG1.type = "number";
    inputG1.placeholder = "0";
    inputG1.classList.add("goalInput");
    inputG1.onkeyup = function() { switchToNextInput(); };
    if (debug_fast_skip) inputG1.value = homeDefaultGoals;

    const inputT2 = document.createElement("input");
    inputT2.type = "text";
    inputT2.value = awayClub.displayName;
    inputT2.disabled = true;
    inputT2.classList.add("teamInput");

    const inputG2 = document.createElement("input");
    inputG2.type = "number";
    inputG2.placeholder = "0";
    inputG2.classList.add("goalInput");
    inputG2.onkeyup = function() { switchToNextInput(); };
    if (debug_fast_skip) inputG2.value = awayDefaultGoals;

    const row = document.createElement("div");
    row.classList.add("inputContainer");
    row.appendChild(inputT1);
    row.appendChild(inputG1);
    row.appendChild(document.createElement("br"));
    row.appendChild(inputT2);
    row.appendChild(inputG2);
    return row;
}

function showMatches(leagueName) {
    const league = dLeagues.find(leagueObj => leagueObj.name === leagueName);

    if (!league) {
        throw new Error(`League ${leagueName} not found.`);
    }
    
    const container = document.getElementById("inputContainer");
    container.innerHTML = "";

    let matchesAmntMatchday = league.clubs.length / 2;
    if(league.isInKnockoutPhase){
        matchesAmntMatchday = league.knockoutTeamsList.length/2;
    }
    let remainingMatches = matchesAmntMatchday;

    if(debug_log_everything)console.log(`Spieltag: ${league.crntweek}, Geplante Matches: ${matchesAmntMatchday}`);
    if(debug_log_everything)console.log("[DEBUG] League: ", league);
    if(debug_log_everything)console.log("[DEBUG] Matchplan: ", league.matchplan);

    while (remainingMatches > 0) {
        // let index = (matchesAmntMatchday - remainingMatches) + league.crntweek * matchesAmntMatchday;
        let index = league.lastShownMatchIndex;
        let match = league.matchplan[index];

        if(debug_log_everything)console.log(`\n[DEBUG] Prüfe Match Index: ${index}`);
        if(debug_log_everything)console.log(`[DEBUG] Prüfe Last Shown Match Index: ${league.lastShownMatchIndex}`);

        if (match) {
            try {
                t1 = findClubObjByName(match[0].name);
                t2 = findClubObjByName(match[1].name);
                
                if(debug_log_everything)console.log(`  → Match gefunden: ${t1} vs. ${t2}`);
                remainingMatches--;
            } catch (error) {
                console.error(`[ERROR] Fehler bei Match ${index}:`, error);

                remainingMatches = 0;
                league.matchdaysPlayed += 1;
                container.appendChild(document.createElement("br"));

                const calcButton = document.createElement("button");
                calcButton.id = "calcButton";
                calcButton.innerText = "Continue";
                calcButton.onclick = calculateInput;
                calcButton.disabled = false;
                container.appendChild(calcButton);
                return;
            }
        } else {
            console.warn(`[WARN] Kein Match gefunden an Index ${index}. Schleife wird abgebrochen.`);
            return;
        }
        
        
//-------------NEW MATCHMAKING--------------

        league.lastShownMatchIndex+=1;
        container.appendChild(createMatchInputRow(t1, t2));
    }
    league.matchdaysPlayed+=1;
    container.appendChild(document.createElement("br"));

    const calcButton = document.createElement("button");
    calcButton.id = "calcButton";
    calcButton.classList.add("gameButton");
    calcButton.innerText = "Continue";
    calcButton.onclick = calculateInput;
    calcButton.disabled = false;
    container.appendChild(calcButton);

    const simulationButton = document.createElement("button");
    simulationButton.id = "simButton";
    simulationButton.classList.add("gameButton");
    simulationButton.innerText = "Simulate All";
    simulationButton.onclick = simulateAll;
    simulationButton.disabled = false;
    container.appendChild(simulationButton);
    container.appendChild(createAutoSkipButton());
}

function updateDropdownOptions(){
    const dropdown = document.getElementById('LeagueDropdown');
    dropdown.innerHTML = "";

    // Add a placeholder option
    const placeholderOption = document.createElement('option');
    placeholderOption.text = "Select League"; // Placeholder text
    placeholderOption.value = ""; // Empty value
    placeholderOption.disabled = true; // Disable this option
    placeholderOption.selected = true; // Make it selected by default
    dropdown.appendChild(placeholderOption);

    dLeagues.forEach(leagueObj => {
        leaguename = leagueObj.name;
        const option = document.createElement('option');
        option.value = leaguename;
        option.text = leaguename;
        dropdown.appendChild(option);
    })
}

function updateDropdownOptionsByList(list){
    const dropdown = document.getElementById('LeagueDropdown2');
    dropdown.innerHTML = "";

    // Add a placeholder option
    const placeholderOption = document.createElement('option');
    placeholderOption.text = "Select League"; // Placeholder text
    placeholderOption.value = ""; // Empty value
    placeholderOption.disabled = true; // Disable this option
    placeholderOption.selected = true; // Make it selected by default
    dropdown.appendChild(placeholderOption);

    list.forEach(leagueObj => {
        leaguename = leagueObj.name;
        const option = document.createElement('option');
        option.value = leaguename;
        option.text = leaguename;
        dropdown.appendChild(option);
    })

    dropdown.addEventListener('change', function() {
        //calls when a league is selected out of the dropdown menu
        leagueName = dropdown.value;
        const league = dLeagues.find(leagueObj => leagueObj.name === leagueName);
        activeLeague=league;
        updateTabel(league.getSortedClubs(),league);
    });
    
    dropdown.style.display = "inline";
}

function getTablePositionBackground(league, position) {
    const zones = [
        [league.promotePositions, promoteColor],
        [league.promotePlayoffs, promoteplayoffColor],
        [league.relegatePositions, relegateColor],
        [league.relegatePlayoffs, relegateplayoffColor],
        [league.CLPositions, CLColor],
        [league.ELPositions, ELColor],
        [league.CoLPositions, CoLColor]
    ];
    for (const [positions, color] of zones) {
        if (positions.includes(position)) return color;
    }
    return null;
}

function createLeagueTableRow(club, position, league) {
    const clubObj = findClubObjByName(club.name);
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    if (clubObj.logoURL !== "EMPTY") {
        const logoImg = document.createElement("img");
        logoImg.src = clubObj.logoURL;
        logoImg.alt = `${clubObj.name} logo`;
        logoImg.id = "clubLogoTable";
        nameCell.appendChild(logoImg);
    }
    const nameBold = document.createElement("b");
    nameBold.textContent = clubObj.displayName;
    nameCell.appendChild(nameBold);

    const pointsCell = document.createElement("td");
    const pointsBold = document.createElement("b");
    pointsBold.textContent = club.points;
    pointsCell.appendChild(pointsBold);

    const makeTextCell = (val) => {
        const td = document.createElement("td");
        td.textContent = val;
        return td;
    };

    const cells = [
        makeTextCell(position),
        nameCell,
        makeTextCell(+league.crntweek),
        pointsCell,
        makeTextCell(club.goaldif),
        makeTextCell(club.goals),
        makeTextCell(club.conceded),
        makeTextCell(club.wins),
        makeTextCell(club.draws),
        makeTextCell(club.losses)
    ];

    const bgColor = getTablePositionBackground(league, position);
    const isChampion = position === 1 && league.hasChampion;

    cells.forEach(cell => {
        cell.onclick = () => updateClubInfo(activeLeague.sortedClubs[position - 1]);
        if (isChampion) cell.style.color = championColor;
        if (bgColor) cell.style.backgroundColor = bgColor;
        row.appendChild(cell);
    });

    return row;
}

function updateTabel(sortedClubs, league) {
    const tableBody = document.getElementById("LeagueTable");
    tableBody.innerHTML = "";
    if (league.isInKnockoutPhase) {
        tableBody.style.display = "none";
        renderLeagueKnockoutTree(league);
        return;
    }

    const cupTable = document.getElementById("CupTable");
    if (cupTable) cupTable.style.display = "none";
    tableBody.style.display = "block";

    const theadrow = document.createElement("tr");
    ["Pos.", "Name", "M", "Pts.", "+/-", "Goals", "Rcvd.", "W", "D", "L"].forEach(label => {
        const th = document.createElement("th");
        th.textContent = label;
        theadrow.appendChild(th);
    });
    tableBody.appendChild(theadrow);

    sortedClubs.forEach((club, idx) => {
        tableBody.appendChild(createLeagueTableRow(club, idx + 1, league));
    });
}

function switchToNextInput(first) {
    if (typeof event !== 'undefined' && event && (event.key === 'Enter' || event.key === 'F5' || event.key === 'Backspace')) return;
    //create array of all items from class "goalInput"
    const goalInputs = document.querySelectorAll('.goalInput');
    //get the index of the current input element
    const currentIndex = Array.from(goalInputs).indexOf(document.activeElement);
    //get the next input element
    let nextInput = goalInputs[currentIndex + 1];
    if(first) nextInput = goalInputs[0];
    //if there is a next input element, focus on it
    if (nextInput) {
        nextInput.focus();
    }
    else {
        //if there is no next input element, focus on the calcButton
        if(document.getElementById("calcButton"))document.getElementById("calcButton").focus();
        if(document.getElementById("submitButton"))document.getElementById("submitButton").focus();
    }
}

function resetClubInfo(){
    document.getElementById("ClubInfoContainer").innerHTML = "";
}

function updateClubInfo(clubSorted) {
    const club = findClubObjByName(clubSorted.name);
    if (!club) return;

    resetClubInfo();
    const infoContainer = document.getElementById("ClubInfoContainer");

    if (debug_log_everything) console.log("opened menu for " + club.name);
    const clubHeader = document.createElement("h1");

    if (club.logoURL && club.logoURL !== "EMPTY") {
        const logoImg = document.createElement("img");
        logoImg.src = club.logoURL;
        logoImg.id = "clubLogoInfo";
        clubHeader.appendChild(logoImg);
    }
    clubHeader.appendChild(document.createTextNode(club.displayName));
    clubHeader.classList.add("win95-window-title");
    clubHeader.style.marginTop = "20px";

    const closeButton = document.createElement("button");
    closeButton.textContent = "X";
    closeButton.classList.add("win95-close");
    closeButton.onclick = () => resetClubInfo();
    clubHeader.appendChild(closeButton);
    infoContainer.appendChild(clubHeader);

    const tabContainer = document.createElement("div");
    tabContainer.classList.add("win95-tab-container");
    infoContainer.appendChild(tabContainer);

    const tabs = [
        { id: "matchHistory", label: "📆 Match History" },
        { id: "clubStats", label: "📊 Club Stats" },
        { id: "trophyHall", label: "🏆 Trophy Hall" }
    ];

    const contentContainers = {};
    tabs.forEach((tab, index) => {
        const tabButton = document.createElement("button");
        tabButton.textContent = tab.label;
        tabButton.id = `tab-${tab.id}`;
        tabButton.classList.add("win95-tab");
        if (index === 0) tabButton.classList.add("win95-tab-active");
        tabContainer.appendChild(tabButton);

        const contentContainer = document.createElement("div");
        contentContainer.id = `content-${tab.id}`;
        contentContainer.classList.add("win95-content");
        if (index !== 0) contentContainer.classList.add("win95-content-hidden");
        infoContainer.appendChild(contentContainer);
        contentContainers[tab.id] = contentContainer;

        tabButton.addEventListener("click", () => {
            tabs.forEach(t => {
                document.getElementById(`tab-${t.id}`).classList.remove("win95-tab-active");
                document.getElementById(`content-${t.id}`).classList.add("win95-content-hidden");
            });
            tabButton.classList.add("win95-tab-active");
            contentContainer.classList.remove("win95-content-hidden");
        });
    });

    renderClubMatchHistoryTab(club, contentContainers.matchHistory);
    renderClubStatsTab(club, contentContainers.clubStats);
    renderClubTrophyTab(club, contentContainers.trophyHall);
}

function renderClubMatchHistoryTab(club, matchContent) {
    let leagues = ["All", ...club.getLeagues()];
    leagues = leagues.filter(name => loadedLeagues.some(league => league.name === name));
    leagues.push("All");
    let currentLeagueIndex = 0;

    if (activeLeague && activeLeague.name) {
        const activeIndex = leagues.indexOf(activeLeague.name);
        if (activeIndex !== -1) currentLeagueIndex = activeIndex;
    }

    const leagueNav = document.createElement("div");
    leagueNav.classList.add("win95-nav-container");

    const leftArrow = document.createElement("button");
    leftArrow.innerHTML = "&larr;";
    leftArrow.classList.add("win95-button", "win95-arrow");

    const leagueTitle = document.createElement("div");
    leagueTitle.textContent = leagues[currentLeagueIndex];
    leagueTitle.classList.add("win95-title-box");

    const rightArrow = document.createElement("button");
    rightArrow.innerHTML = "&rarr;";
    rightArrow.classList.add("win95-button", "win95-arrow");

    if (leagues.length > 2) leagueNav.appendChild(leftArrow);
    leagueNav.appendChild(leagueTitle);
    if (leagues.length > 2) leagueNav.appendChild(rightArrow);
    matchContent.appendChild(leagueNav);

    const matchContainer = document.createElement("div");
    matchContainer.classList.add("win95-table-container");
    const matchTable = document.createElement("table");
    matchTable.classList.add("win95-table");

    const headerRow = document.createElement("tr");
    ["Home Team", "Home Goals", "Away Goals", "Away Team"].forEach(text => {
        const th = document.createElement("th");
        th.textContent = text;
        th.classList.add("win95-table-header");
        headerRow.appendChild(th);
    });
    matchTable.appendChild(headerRow);
    matchContainer.appendChild(matchTable);
    matchContent.appendChild(matchContainer);

    const updateMatches = (leagueFilter) => {
        while (matchTable.rows.length > 1) matchTable.deleteRow(1);

        club.matches.forEach(match => {
            if (leagueFilter !== "All" && match.league.name !== leagueFilter) return;

            const row = document.createElement("tr");
            const homeCell = document.createElement("td");
            homeCell.textContent = match.homeClub.displayName;
            if (match.homeClub.name == club.name) homeCell.style.fontWeight = "bold";
            homeCell.classList.add("win95-table-cell");

            const homeGoals = document.createElement("td");
            homeGoals.textContent = match.homeGoals;
            homeGoals.classList.add("win95-table-cell");

            const awayGoals = document.createElement("td");
            awayGoals.textContent = match.awayGoals;
            awayGoals.classList.add("win95-table-cell");

            const awayCell = document.createElement("td");
            awayCell.textContent = match.awayClub.displayName;
            if (match.awayClub.name == club.name) awayCell.style.fontWeight = "bold";
            awayCell.classList.add("win95-table-cell");

            row.classList.add("win95-table-row");
            if (show_color_in_match_list) {
                const isHome = club.name == match.homeClub.name;
                if (match.homeGoals === match.awayGoals) {
                    row.classList.add("win95-result-draw");
                } else if ((match.homeGoals > match.awayGoals) === isHome) {
                    row.classList.add("win95-result-win");
                } else {
                    row.classList.add("win95-result-loss");
                }
            }

            row.append(homeCell, homeGoals, awayGoals, awayCell);
            matchTable.appendChild(row);
        });
    };

    updateMatches(leagues[currentLeagueIndex]);

    leftArrow.addEventListener("click", () => {
        currentLeagueIndex = (currentLeagueIndex - 1 + leagues.length) % leagues.length;
        leagueTitle.textContent = leagues[currentLeagueIndex];
        updateMatches(leagues[currentLeagueIndex]);
    });

    rightArrow.addEventListener("click", () => {
        currentLeagueIndex = (currentLeagueIndex + 1) % leagues.length;
        leagueTitle.textContent = leagues[currentLeagueIndex];
        updateMatches(leagues[currentLeagueIndex]);
    });
}

function renderClubStatsTab(club, statsContent) {
    const statsContainer = document.createElement("div");
    statsContainer.classList.add("win95-stats-container");

    const devHeader = document.createElement("text");
    devHeader.textContent = "📈 Development 📉";
    statsContainer.appendChild(devHeader);

    const devButtonsWrapper = document.createElement("div");
    devButtonsWrapper.style.display = "flex";
    devButtonsWrapper.style.gap = "12px";

    const createDevButton = (label, onClick) => {
        const btn = document.createElement("button");
        btn.textContent = label;
        btn.classList.add("win95-button");
        btn.style.backgroundColor = "#DDDDDD";
        btn.style.padding = "12px";
        btn.style.width = "100%";
        btn.addEventListener("click", onClick);
        return btn;
    };

    devButtonsWrapper.appendChild(createDevButton("Seasonal Development", () => {
        showSeasonalDiagram(club.seasonalPositions[activeLeague.name], activeLeague.name, club.name);
    }));
    devButtonsWrapper.appendChild(createDevButton("Historical Development", () => {
        showHistoricalDiagram(club);
    }));
    statsContainer.appendChild(devButtonsWrapper);

    const statsHeader = document.createElement("text");
    statsHeader.textContent = "📋 Statistics 🧮";
    statsContainer.appendChild(statsHeader);

    const played = club.totalMatches || 0;
    const avgGoals = played > 0 ? (club.totalGoals / played).toFixed(1) : "0.0";
    const pct = (n) => played > 0 ? ((n / played) * 100).toFixed(0) : "0";

    const statsData = [
        {
            title: "Highest Victory",
            value: club.highestVictoryMatch ? formatMatch(club.highestVictoryMatch, club.name) : "No matches won"
        },
        {
            title: "Worst Defeat",
            value: club.highestLossMatch ? formatMatch(club.highestLossMatch, club.name) : "No matches lost"
        },
        {
            title: "Total Matches",
            value: `${played} matches played`
        },
        {
            title: "Total Goals",
            value: `${club.totalGoals} goals shot \n avg. ${avgGoals} per match`
        },
        {
            title: "Wins/Draws/Losses",
            value: `${club.totalVictories} / ${club.totalDraws} / ${club.totalDefeats} \n  ${pct(club.totalVictories)}% / ${pct(club.totalDraws)}% / ${pct(club.totalDefeats)}%`
        }
    ];

    statsData.forEach(stat => {
        const statCard = document.createElement("div");
        statCard.classList.add("win95-stat-card");

        const statTitle = document.createElement("div");
        statTitle.textContent = stat.title;
        statTitle.classList.add("win95-stat-title");

        const statValue = document.createElement("div");
        statValue.innerHTML = stat.value.replace(/\n/g, "<br>");
        statValue.classList.add("win95-stat-value");

        statCard.appendChild(statTitle);
        statCard.appendChild(statValue);
        statsContainer.appendChild(statCard);
    });

    statsContent.appendChild(statsContainer);
}

function renderClubTrophyTab(club, trophyContent) {
    const trophyContainer = document.createElement("div");
    trophyContainer.classList.add("win95-trophy-container");

    const trophies = club.getAllTrophies();
    if (trophies.length === 0) {
        const noTrophies = document.createElement("div");
        noTrophies.textContent = "No trophies won yet";
        noTrophies.style.textAlign = "center";
        noTrophies.style.padding = "20px";
        trophyContainer.appendChild(noTrophies);
    } else {
        trophies.forEach(trophy => {
            for (let i = 0; i < trophy.count; i++) {
                const trophyElement = document.createElement("div");
                trophyElement.classList.add("win95-trophy");

                const trophyImage = document.createElement("img");
                trophyImage.src = trophy.imageURL || "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTE9R0VEDbO1_UjIHy3--KDBsO-iQjMub4KtQ&s";
                trophyImage.alt = trophy.name;
                trophyImage.classList.add("trophy-image");

                const trophyName = document.createElement("div");
                const nameWords = trophy.name.split(" ");
                trophyName.textContent = nameWords.length > 1 ? nameWords.slice(0, -1).join(" ") : trophy.name;
                trophyName.classList.add("trophy-name");

                const trophySeason = document.createElement("div");
                const seasonIndex = i % trophy.seasons.length;
                trophySeason.textContent = `Season: ${trophy.seasons[seasonIndex]}`;
                trophySeason.classList.add("trophy-seasons");

                trophyElement.addEventListener("click", () => showTrophyWinners(trophy.name));
                trophyElement.appendChild(trophyImage);
                trophyElement.appendChild(trophyName);
                trophyElement.appendChild(trophySeason);
                trophyContainer.appendChild(trophyElement);
            }
        });
    }

    trophyContent.appendChild(trophyContainer);
}

function formatMatch(match, clubName) {
    if(!match || !match.homeClub || !match.awayClub) return "🔴 Unexpected Error 🔴";
    const isHomeMatch = match.homeClub.name === clubName;
    const opponent = isHomeMatch ? match.awayClub.displayName : match.homeClub.displayName;
    const score = `${match.homeGoals} - ${match.awayGoals}`;
    const result = isHomeMatch 
        ? (match.homeGoals > match.awayGoals ? "Win" : (match.homeGoals < match.awayGoals ? "Loss" : "Draw"))
        : (match.awayGoals > match.homeGoals ? "Win" : (match.awayGoals < match.homeGoals ? "Loss" : "Draw"));
    
    return `${score} ${isHomeMatch ? "vs." : "at"} ${opponent}`;
}

function collectInternationalQualifiers() {
    const qualifiedClubs = new Set();
    const clQualifiers = [];
    const elQualifiers = [];
    const colQualifiers = [];

    const addQualifiers = (league, positions, targetList) => {
        if (!positions?.length) return;
        const isUnplayed = league.crntweek === 0 && (league.matches?.length || 0) === 0;
        const rankedClubs = isUnplayed
            ? [...league.clubs].sort((a, b) => b.hardcodedRating - a.hardcodedRating)
            : null;

        positions.forEach(pos => {
            const club = isUnplayed
                ? rankedClubs[pos - 1]
                : league.clubs.find(c => c.name === league.sortedClubs[pos - 1]?.name);
            if (club && !qualifiedClubs.has(club)) {
                targetList.push(club);
                qualifiedClubs.add(club);
            }
        });
    };

    dLeagues.forEach(domesticLeague => {
        const isDomestic = domesticLeague.association !== "UCL" &&
            domesticLeague.association !== "UEL" &&
            domesticLeague.association !== "UCoL";
        if (!isDomestic) return;

        addQualifiers(domesticLeague, domesticLeague.CLPositions, clQualifiers);
        addQualifiers(domesticLeague, domesticLeague.ELPositions, elQualifiers);
        addQualifiers(domesticLeague, domesticLeague.CoLPositions, colQualifiers);
    });

    return { clQualifiers, elQualifiers, colQualifiers, qualifiedClubs };
}

function populateInternationalLeague(leagueName, qualifiers, fillPool, qualifiedClubs) {
    const league = dLeagues.find(l => l.name === leagueName);
    if (!league) {
        console.error(`League ${leagueName} not found`);
        return null;
    }

    league.clubs = [...qualifiers];
    league.sortedClubs = [];
    league.matches = [];
    league.matchplan = [];

    const targetClubCount = 36;
    const remainingSlots = targetClubCount - league.clubs.length;
    if (remainingSlots > 0) {
        const shuffledPool = [...fillPool].sort(() => Math.random() - 0.5);
        let addedCount = 0;

        for (let i = 0; i < shuffledPool.length && addedCount < remainingSlots; i++) {
            const club = shuffledPool[i];
            if (!qualifiedClubs.has(club)) {
                league.clubs.push(club);
                qualifiedClubs.add(club);
                addedCount++;
            }
        }

        if (addedCount < remainingSlots) {
            console.warn(`${leagueName} - Not enough unique clubs in pool to fill all slots (Added: ${addedCount}, Needed: ${remainingSlots})`);
        }
    }

    league.clubs.forEach(club => club.initializeLeagueStats(league.name));
    league.sortedClubs = league.init_sortedClubs(league.clubs);
    league.matchplan = league.generateMatchplan();
    return league;
}

function populateInternationalLeagues() {
    const { clQualifiers, elQualifiers, colQualifiers, qualifiedClubs } = collectInternationalQualifiers();

    console.log(`CL Qualifiers from domestic leagues: ${clQualifiers.length}`);
    console.log(`EL Qualifiers from domestic leagues: ${elQualifiers.length}`);
    console.log(`CoL Qualifiers from domestic leagues: ${colQualifiers.length}`);

    const cl = populateInternationalLeague("Champions League", clQualifiers, clPool, qualifiedClubs);
    const el = populateInternationalLeague("Europa League", elQualifiers, elPool, qualifiedClubs);
    const col = populateInternationalLeague("Conference League", colQualifiers, colPool, qualifiedClubs);

    console.log(`Final Counts - CL: ${cl?.clubs.length ?? 0}, EL: ${el?.clubs.length ?? 0}, CoL: ${col?.clubs.length ?? 0}`);
    if (debug_log_everything) {
        console.log("CL Clubs:", cl?.clubs.map(c => `${c.name} (${c.hardcodedRating})`));
        console.log("EL Clubs:", el?.clubs.map(c => `${c.name} (${c.hardcodedRating})`));
        console.log("CoL Clubs:", col?.clubs.map(c => `${c.name} (${c.hardcodedRating})`));
    }
}

// Call this function at the start of a new season, after standings are finalized
// 1. Make the function async
async function startNewSeasonWithInternationalLeagues() {
    //update season variables
    currentSeason++;
    currentYear++;

    // Blend in/out elements
    document.getElementById("LeagueDropdown2").style.display = "none";
    document.getElementById("nextSeasonButton").style.display = "none";
    const seasonOverAutoSkip = document.getElementById("seasonOverAutoSkipButton");
    if (seasonOverAutoSkip) seasonOverAutoSkip.style.display = "none";

    // 2. Add error handling
    try {
        // first populate international leagues
        populateInternationalLeagues();

        // then handle domestic transition
        await seasonManager.handleSeasonTransition(); // 3. Add await here

        document.getElementById("inputContainer").style.display = "block";

        // Reset calendar with all leagues
        seasonCalendar = new Calendar(loadedLeagues);
        loadedCups.forEach(cup => {
            seasonCalendar.spreadIntoCalendar(cup.name, cup.totalRounds);
        });

        dropdown.style.display = "none";
        enterCalendarCompetition(true);

    } catch (error) {
        console.error("Season transition failed:", error);
        // Handle error (show message to user, reset state, etc.)
    }
}


function logBase2(x){
    return Math.log2(x);
}

function isPowerOfTwo(n) {
    return n > 0 && (n & (n - 1)) === 0;
}

function seasonOver() {
    simulateUnloadedLeagues();
    simulateUnloadedCups();

    updateDropdownOptionsByList(loadedLeagues);

    document.querySelectorAll(".gameButton").forEach(button => button.style.display = "none");
    document.getElementById("inputContainer").style.display = "none";
    document.getElementById("nextSeasonButton").style.display = "inline";
    ensureSeasonOverAutoSkipButton();
}

function newSeasonConfirm(){
    createPopup("New Season","Promote clubs and start a new season?",2,["Yes","No"],[function(){startNewSeasonWithInternationalLeagues();closePopup();},closePopup]);
}

function simulateUnloadedLeagues(){
    const notLoadedLeagues = dLeagues.filter(league => !loadedLeagues.includes(league));

    notLoadedLeagues.forEach(league => {
        let simulatedList = league.fullSimulation(userRandomness);

        league.sortedClubs = simulatedList.map(simulatedClub => {
            return { name: simulatedClub.weightedClub.name };
        });
    })
}

function simulateUnloadedCups() {
    const notLoadedCups = dTournaments.filter(cup => !loadedCups.includes(cup));
    notLoadedCups.forEach(cup => cup.fullSimulation());
}

function createCupTeamRow(club, score, isWinner, isLoser, penalties) {
    const row = document.createElement("div");
    row.className = "cup-team-row";
    if (isWinner) row.classList.add("cup-team-winner");
    else if (isLoser) row.classList.add("cup-team-loser");

    if (club) {
        row.onclick = () => updateClubInfo(club);
        row.title = club.displayName;
    }

    const left = document.createElement("div");
    left.className = "cup-team-left";

    if (club && club.logoURL && club.logoURL !== "EMPTY") {
        const logo = document.createElement("img");
        logo.src = club.logoURL;
        logo.alt = `${club.name} logo`;
        logo.className = "cup-logo";
        left.appendChild(logo);
    }

    const nameSpan = document.createElement("span");
    nameSpan.className = "cup-team-name";
    nameSpan.textContent = club ? club.displayName : "TBD";
    left.appendChild(nameSpan);

    const scoreSpan = document.createElement("span");
    scoreSpan.className = "cup-team-score";
    if (score !== null && score !== undefined) {
        scoreSpan.textContent = (penalties && isWinner) ? `${score} (P)` : String(score);
    } else {
        scoreSpan.textContent = "-";
    }

    row.appendChild(left);
    row.appendChild(scoreSpan);
    return row;
}

function createCupMatchCard(match, connectorHeight = 0) {
    const card = document.createElement("div");
    card.className = "cup-match-card";

    if (connectorHeight > 0) {
        const bracket = document.createElement("div");
        bracket.className = "cup-bracket-in";
        bracket.style.height = `${connectorHeight}px`;
        card.appendChild(bracket);
    }

    const homeWon = Boolean(match.winner && match.winner === match.home);
    const awayWon = Boolean(match.winner && match.winner === match.away);
    const hasResult = Boolean(match.winner);

    card.appendChild(createCupTeamRow(match.home, match.homeGoals, homeWon, hasResult && !homeWon, match.penalties));
    card.appendChild(createCupTeamRow(match.away, match.awayGoals, awayWon, hasResult && !awayWon, match.penalties));
    return card;
}

function alignCupRoundColumns(columns) {
    // Walk backwards from the latest round so feeder matches in earlier rounds
    // sit adjacent to each other and line up with their next-round pairing.
    for (let r = columns.length - 2; r >= 0; r--) {
        const nextMatches = columns[r + 1].matches;
        const clubOrder = new Map();
        nextMatches.forEach((m, idx) => {
            if (m.home) clubOrder.set(m.home.name, idx * 2);
            if (m.away) clubOrder.set(m.away.name, idx * 2 + 1);
        });

        columns[r].matches = [...columns[r].matches].sort((a, b) => {
            const getPos = (m) => {
                const candidates = [m.winner?.name, m.home?.name, m.away?.name].filter(Boolean);
                let best = Infinity;
                for (const name of candidates) {
                    if (clubOrder.has(name)) {
                        best = Math.min(best, clubOrder.get(name));
                    }
                }
                return best;
            };
            return getPos(a) - getPos(b);
        });
    }
}

function renderBracketTree({ rounds = [], activeMatches = [], activeLabel = "", champion = null }) {
    const cupTable = document.getElementById("CupTable");
    if (!cupTable) return;

    cupTable.innerHTML = "";
    cupTable.style.display = "flex";

    const columns = rounds.map(round => ({
        label: round.label,
        isActive: false,
        matches: [...round.matches]
    }));

    if (!champion && activeMatches.length > 0) {
        columns.push({
            label: activeLabel,
            isActive: true,
            matches: activeMatches
        });
    }

    alignCupRoundColumns(columns);

    const CARD_HEIGHT = 54;
    const BASE_GAP = 10;
    const PITCH = CARD_HEIGHT + BASE_GAP;

    columns.forEach((col, depth) => {
        const colDiv = document.createElement("div");
        colDiv.className = "cup-round-col";
        if (col.isActive) colDiv.classList.add("cup-round-active");

        const header = document.createElement("div");
        header.className = "cup-round-header";
        header.textContent = col.isActive ? `${col.label} (Current)` : col.label;
        colDiv.appendChild(header);

        const factor = Math.pow(2, depth);
        const matchesDiv = document.createElement("div");
        matchesDiv.className = "cup-round-matches";
        matchesDiv.style.paddingTop = `${((factor - 1) / 2) * PITCH}px`;
        matchesDiv.style.gap = `${factor * PITCH - CARD_HEIGHT}px`;

        const connectorHeight = depth > 0 ? Math.pow(2, depth - 1) * PITCH : 0;
        col.matches.forEach(m => matchesDiv.appendChild(createCupMatchCard(m, connectorHeight)));
        colDiv.appendChild(matchesDiv);

        cupTable.appendChild(colDiv);
    });

    if (champion) {
        const champCol = document.createElement("div");
        champCol.className = "cup-round-col";

        const header = document.createElement("div");
        header.className = "cup-round-header";
        header.textContent = "Champion";
        champCol.appendChild(header);

        const finalFactor = Math.pow(2, Math.max(0, columns.length - 1));
        const champWrap = document.createElement("div");
        champWrap.className = "cup-round-matches";
        champWrap.style.paddingTop = `${Math.max(0, ((finalFactor - 1) / 2) * PITCH - 18)}px`;

        const champCard = document.createElement("div");
        champCard.className = "cup-champion-card";
        champCard.onclick = () => updateClubInfo(champion);

        if (columns.length > 0) {
            const champLine = document.createElement("div");
            champLine.className = "cup-champion-connector";
            champCard.appendChild(champLine);
        }

        if (champion.logoURL && champion.logoURL !== "EMPTY") {
            const logo = document.createElement("img");
            logo.src = champion.logoURL;
            logo.alt = `${champion.name} logo`;
            logo.className = "cup-champion-logo";
            champCard.appendChild(logo);
        }

        const nameEl = document.createElement("div");
        nameEl.className = "cup-champion-name";
        nameEl.textContent = `🏆 ${champion.displayName}`;
        champCard.appendChild(nameEl);

        champWrap.appendChild(champCard);
        champCol.appendChild(champWrap);
        cupTable.appendChild(champCol);
    }
}

function renderCupTree(cup) {
    const activeMatches = (cup.remainingClubs.length > 1 && cup.matchplan.length > 0)
        ? cup.matchplan.map(([home, away]) => ({
            home,
            away,
            homeGoals: null,
            awayGoals: null,
            winner: null,
            penalties: false
        }))
        : [];

    renderBracketTree({
        rounds: cup.rounds || [],
        activeMatches,
        activeLabel: getCupRoundLabel(cup.remainingClubs.length),
        champion: cup.remainingClubs.length === 1 ? cup.remainingClubs[0] : null
    });
}

function renderLeagueKnockoutTree(league) {
    const teamCount = league.knockoutTeamsList?.length || 0;
    const champion = (teamCount === 1 && (league.knockoutRounds?.length || 0) > 0)
        ? findClubObjByName(league.knockoutTeamsList[0])
        : null;

    let activeMatches = [];
    if (!champion && teamCount > 1) {
        const pairCount = teamCount / 2;
        const populated = (league.matchplan || []).filter(m => m && m[0] && m[1]);
        const currentPairs = populated.slice(-pairCount);
        activeMatches = currentPairs.map(([h, a]) => ({
            home: findClubObjByName(h.name || h),
            away: findClubObjByName(a.name || a),
            homeGoals: null,
            awayGoals: null,
            winner: null,
            penalties: false
        }));
    }

    renderBracketTree({
        rounds: league.knockoutRounds || [],
        activeMatches,
        activeLabel: getCupRoundLabel(teamCount),
        champion
    });
}

function switchToCup(cup){
    document.getElementById("LeagueTable").style.display = "none";
    console.log("its time for "+cup.name);
    renderCupTree(cup);
    showCupMatches(cup);
}

function showCupMatches(cup) {
    inputContainer = document.getElementById("inputContainer");
    inputContainer.innerHTML = "";
    cup.matchplan.forEach(match => {
        const home = match[0];
        const away = match[1];

        inputContainer.appendChild(createMatchInputRow(home, away, 0, 3));
    })

    const submitButton = document.createElement("button");
    submitButton.id = "submitButton";
    submitButton.classList.add("gameButton")
    submitButton.innerText = "Next Round";
    submitButton.onclick = function(){cup.roundFinished()};
    inputContainer.appendChild(submitButton);

    const simulationButton = document.createElement("button");
    simulationButton.id = "simButton";
    simulationButton.classList.add("gameButton");
    simulationButton.innerText = "Simulate All";
    simulationButton.onclick = simulateAll;
    inputContainer.appendChild(simulationButton);
    inputContainer.appendChild(createAutoSkipButton());
}

function toggleSaving(){
    if(savingEnabled){
        savingEnabled = false;
        document.getElementById("savingIndicator").querySelector("img").src = "assets/images/saving_disabled.png"
    }
    else{
        savingEnabled = true;
        document.getElementById("savingIndicator").querySelector("img").src = "assets/images/saving_enabled.png"
    }
}

function applyAutoSkipToCurrent() {
    if (!seasonCalendar || !activeLeague) return false;
    if (seasonCalendar.calendarIndex >= seasonCalendar.Calendar.length) return false;
    if (activeLeague !== getCompetitionByName(seasonCalendar.Calendar[seasonCalendar.calendarIndex])) return false;
    if (!isAutoSkipped(activeLeague)) return false;

    if (activeLeague instanceof League) {
        autoSimulateLeagueMatchday(activeLeague);
        updateTabel(activeLeague.getSortedClubs(), activeLeague);
    } else {
        autoSimulateCupRound(activeLeague);
    }

    const completedCompetition = activeLeague;
    matchesCalculated(completedCompetition);
    return true;
}

function getAutoSkipButtonLabel() {
    const count = autoSkipped.length;
    return count > 0 ? `Auto-Skip (${count} active)` : "Auto-Skip";
}

function refreshAutoSkipButtonLabels() {
    document.querySelectorAll(".autoSkipButton").forEach(btn => {
        btn.textContent = getAutoSkipButtonLabel();
    });
}

function createAutoSkipButton(extraClass = "") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.classList.add("autoSkipButton");
    if (extraClass) btn.classList.add(extraClass);
    btn.title = "Choose which loaded competitions are simulated automatically";
    btn.textContent = getAutoSkipButtonLabel();
    btn.onclick = openAutoSkipSettings;
    return btn;
}

function ensureSeasonOverAutoSkipButton() {
    let btn = document.getElementById("seasonOverAutoSkipButton");
    if (!btn) {
        btn = createAutoSkipButton("seasonOverAutoSkip");
        btn.id = "seasonOverAutoSkipButton";
        const nextBtn = document.getElementById("nextSeasonButton");
        if (nextBtn && nextBtn.parentNode) nextBtn.parentNode.insertBefore(btn, nextBtn.nextSibling);
        else document.body.appendChild(btn);
    }
    btn.style.display = "inline-block";
    refreshAutoSkipButtonLabels();
}

function openAutoSkipSettings() {
    const competitions = [...(loadedLeagues || []), ...(loadedCups || [])];

    const container = document.createElement('div');
    container.style.textAlign = 'left';
    container.style.maxHeight = '55vh';
    container.style.overflowY = 'auto';
    container.style.padding = '0 6px';
    container.style.fontFamily = "'Old Sans Serif', sans-serif";
    container.style.fontSize = '15px';

    if (competitions.length === 0) {
        const empty = document.createElement('div');
        empty.textContent = 'No loaded competitions yet.';
        empty.style.fontSize = '15px';
        empty.style.padding = '10px';
        empty.style.textAlign = 'center';
        container.appendChild(empty);
    } else {
        competitions.forEach(competition => {
            const row = document.createElement('label');
            row.style.display = 'flex';
            row.style.alignItems = 'center';
            row.style.gap = '10px';
            row.style.padding = '8px 6px';
            row.style.cursor = 'pointer';
            row.style.borderBottom = '1px solid #909090';
            row.style.fontSize = '15px';
            row.style.lineHeight = '1.2';
            row.style.fontWeight = 'normal';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.classList.add('win95-checkbox');
            checkbox.style.flexShrink = '0';
            checkbox.checked = isAutoSkipped(competition);
            checkbox.addEventListener('change', () => {
                if (checkbox.checked) {
                    if (!autoSkipped.includes(competition.name)) autoSkipped.push(competition.name);
                } else {
                    autoSkipped = autoSkipped.filter(name => name !== competition.name);
                }
                refreshAutoSkipButtonLabels();
            });

            const labelText = document.createElement('span');
            labelText.textContent = competition.name;
            labelText.style.flex = '1';
            labelText.style.whiteSpace = 'normal';

            row.appendChild(checkbox);
            row.appendChild(labelText);
            container.appendChild(row);
        });
    }

    createPopup(
        "Auto-Skip Competitions",
        "Checked competitions are simulated automatically.",
        1,
        ["Done"],
        [function () {
            closePopup();
            const autoAdvanced = applyAutoSkipToCurrent();
            refreshAutoSkipButtonLabels();
            const inActiveSeason = seasonCalendar && seasonCalendar.calendarIndex < seasonCalendar.Calendar.length;
            if (!autoAdvanced && savingEnabled && inActiveSeason) saveToStorage();
        }],
        [container]
    );
    const popup = document.getElementById('popup');
    if (popup) {
        popup.style.width = '420px';
        popup.style.maxWidth = '92vw';
        const popupText = popup.querySelector('.popup-text');
        if (popupText) {
            popupText.style.fontSize = '15px';
            popupText.style.marginTop = '8px';
            popupText.style.marginBottom = '10px';
        }
    }
}

function formatSaveTimestamp(isoString) {
    if (!isoString) return "";
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString();
}

function openSaveSlotModal(mode) {
    const isSaveMode = mode === "save";
    let slots = getAllSaveSlots();

    let selectedSlot = isSaveMode
        ? (slots.find(s => !s.exists)?.slot || 1)
        : (slots.find(s => s.exists)?.slot || 1);

    const container = document.createElement("div");
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.gap = "8px";
    container.style.marginTop = "8px";
    container.style.textAlign = "left";

    const listWrapper = document.createElement("div");
    listWrapper.style.display = "flex";
    listWrapper.style.flexDirection = "column";
    listWrapper.style.gap = "6px";
    container.appendChild(listWrapper);

    let nameInput = null;
    let descInput = null;
    let overwriteNote = null;
    let nameDirty = false;
    let descDirty = false;

    const syncInputsToSelected = () => {
        const meta = slots.find(s => s.slot === selectedSlot);
        if (!meta) return;
        if (isSaveMode) {
            if (nameInput && !nameDirty) nameInput.value = meta.exists ? meta.name : `Save Slot ${meta.slot}`;
            if (descInput && !descDirty) descInput.value = meta.exists ? meta.description : "";
            if (overwriteNote) {
                overwriteNote.textContent = meta.exists
                    ? `⚠️ Slot ${meta.slot} ("${meta.name}") will be overwritten.`
                    : `Slot ${meta.slot} is empty.`;
                overwriteNote.style.color = meta.exists ? "#b45309" : "#2f855a";
            }
        }
    };

    const renderSlots = () => {
        slots = getAllSaveSlots();
        listWrapper.innerHTML = "";

        slots.forEach(meta => {
            const card = document.createElement("div");
            card.style.border = meta.slot === selectedSlot ? "2px solid #000080" : "1px solid #888";
            card.style.backgroundColor = meta.slot === selectedSlot ? "#dce6f7" : "#f4f4f4";
            card.style.padding = "8px 10px";
            card.style.cursor = "pointer";
            card.style.display = "flex";
            card.style.justifyContent = "space-between";
            card.style.alignItems = "center";
            card.style.gap = "8px";

            const infoDiv = document.createElement("div");
            infoDiv.style.flex = "1";

            const titleLine = document.createElement("div");
            titleLine.style.fontWeight = "bold";
            titleLine.textContent = meta.exists
                ? `Slot ${meta.slot}: ${meta.name}`
                : `Slot ${meta.slot}: Empty`;
            infoDiv.appendChild(titleLine);

            if (meta.exists) {
                if (meta.description) {
                    const descLine = document.createElement("div");
                    descLine.style.fontSize = "12px";
                    descLine.style.color = "#333";
                    descLine.textContent = meta.description;
                    infoDiv.appendChild(descLine);
                }
                const metaLine = document.createElement("div");
                metaLine.style.fontSize = "11px";
                metaLine.style.color = "#555";
                const yr = Number(meta.year) || latestYear;
                const timeStr = formatSaveTimestamp(meta.updatedAt);
                metaLine.textContent = `Season ${meta.season} (20${yr}/${String(yr + 1).padStart(2, "0")})${timeStr ? " • " + timeStr : ""}`;
                infoDiv.appendChild(metaLine);
            }

            card.appendChild(infoDiv);

            if (!isSaveMode && meta.exists) {
                const delBtn = document.createElement("button");
                delBtn.textContent = "Delete";
                delBtn.style.padding = "4px 8px";
                delBtn.style.cursor = "pointer";
                delBtn.onclick = (e) => {
                    e.stopPropagation();
                    deleteSaveSlot(meta.slot);
                    const remaining = getAllSaveSlots();
                    if (!remaining.some(s => s.exists)) {
                        const loadBtn = document.getElementById("loadButton");
                        if (loadBtn) loadBtn.style.display = "none";
                        closePopup();
                        return;
                    }
                    if (selectedSlot === meta.slot) {
                        selectedSlot = remaining.find(s => s.exists)?.slot || 1;
                    }
                    renderSlots();
                };
                card.appendChild(delBtn);
            }

            card.onclick = () => {
                if (!isSaveMode && !meta.exists) return;
                selectedSlot = meta.slot;
                renderSlots();
                syncInputsToSelected();
            };

            listWrapper.appendChild(card);
        });
    };

    if (isSaveMode) {
        const fieldsWrapper = document.createElement("div");
        fieldsWrapper.style.display = "flex";
        fieldsWrapper.style.flexDirection = "column";
        fieldsWrapper.style.gap = "6px";
        fieldsWrapper.style.marginTop = "4px";

        const nameLabel = document.createElement("label");
        nameLabel.textContent = "Save Name:";
        nameLabel.style.fontSize = "12px";
        nameLabel.style.fontWeight = "bold";

        nameInput = document.createElement("input");
        nameInput.type = "text";
        nameInput.maxLength = 40;
        nameInput.placeholder = "e.g. Bayern Career";
        nameInput.style.width = "100%";
        nameInput.style.boxSizing = "border-box";
        nameInput.style.padding = "4px 6px";
        nameInput.addEventListener("input", () => { nameDirty = true; });

        const descLabel = document.createElement("label");
        descLabel.textContent = "Description (optional):";
        descLabel.style.fontSize = "12px";
        descLabel.style.fontWeight = "bold";

        descInput = document.createElement("textarea");
        descInput.rows = 2;
        descInput.maxLength = 120;
        descInput.placeholder = "Notes about this save...";
        descInput.style.width = "100%";
        descInput.style.boxSizing = "border-box";
        descInput.style.padding = "4px 6px";
        descInput.style.resize = "vertical";
        descInput.addEventListener("input", () => { descDirty = true; });

        overwriteNote = document.createElement("div");
        overwriteNote.style.fontSize = "12px";
        overwriteNote.style.fontWeight = "bold";

        fieldsWrapper.appendChild(nameLabel);
        fieldsWrapper.appendChild(nameInput);
        fieldsWrapper.appendChild(descLabel);
        fieldsWrapper.appendChild(descInput);
        fieldsWrapper.appendChild(overwriteNote);
        container.appendChild(fieldsWrapper);
    }

    renderSlots();
    syncInputsToSelected();

    if (isSaveMode) {
        createPopup(
            "Choose Save Slot",
            "Select a slot and name your save:",
            2,
            ["Start & Save", "Cancel"],
            [
                () => {
                    const saveName = nameInput.value.trim() || `Save Slot ${selectedSlot}`;
                    const saveDesc = descInput.value.trim();
                    closePopup();
                    startGame();
                    saveToStorage(selectedSlot, { name: saveName, description: saveDesc });
                },
                closePopup
            ],
            [container]
        );
    } else {
        createPopup(
            "Load Save File",
            "Select a save slot to load:",
            2,
            ["Load", "Cancel"],
            [
                () => {
                    const meta = getSaveSlotMeta(selectedSlot);
                    if (!meta.exists) return;
                    closePopup();
                    loadFromStorage(selectedSlot);
                    savingEnabled = true;
                },
                closePopup
            ],
            [container]
        );
    }
}

function loadSaveFile() {
    if (!checkForSavefile()) return;
    openSaveSlotModal("load");
}

function getSaveSlotKey(slot) {
    return `${SAVE_SLOT_PREFIX}${slot}`;
}

function getSaveSlotData(slot) {
    return readStorageJSON(getSaveSlotKey(slot), null);
}

function getSaveSlotMeta(slot) {
    const data = getSaveSlotData(slot);
    if (!data || !data.state) {
        return {
            slot,
            exists: false,
            name: `Save Slot ${slot}`,
            description: "",
            updatedAt: null,
            season: null,
            year: null
        };
    }
    return {
        slot,
        exists: true,
        name: data.name || `Save Slot ${slot}`,
        description: data.description || "",
        updatedAt: data.updatedAt || null,
        season: data.season ?? data.state.currentSeason ?? 1,
        year: data.year ?? data.state.currentYear ?? latestYear
    };
}

function getAllSaveSlots() {
    const slots = [];
    for (let i = 1; i <= MAX_SAVE_SLOTS; i++) {
        slots.push(getSaveSlotMeta(i));
    }
    return slots;
}

function deleteSaveSlot(slot) {
    localStorage.removeItem(getSaveSlotKey(slot));
}

function migrateLegacySaveToSlot1() {
    if (getSaveSlotData(1) || localStorage.getItem("FBC_dClubs") === null) return;

    const legacyKeys = [
        "FBC_dClubs", "FBC_clPool", "FBC_elPool", "FBC_colPool",
        "FBC_dLeagues", "FBC_dTournaments", "FBC_loadedLeagues", "FBC_loadedCups",
        "FBC_activeLeague", "FBC_finshedLeagues", "FBC_seasonCalendar",
        "FBC_currentSeason", "FBC_currentYear", "FBC_firstYear",
        "FBC_isSeasonOver", "FBC_userRandomness", "FBC_show_color_in_match_list",
        "FBC_debug_flags", "FBC_trophyWinners"
    ];

    const currentSeasonVal = parseInt(localStorage.getItem("FBC_currentSeason"), 10) || 1;
    const currentYearVal = parseInt(localStorage.getItem("FBC_currentYear"), 10) || latestYear;
    const payload = {
        version: 2,
        slot: 1,
        name: "Legacy Save",
        description: "Migrated from previous save",
        updatedAt: new Date().toISOString(),
        season: currentSeasonVal,
        year: currentYearVal,
        state: {
            dClubs: readStorageJSON("FBC_dClubs", []),
            clPool: readStorageJSON("FBC_clPool", []),
            elPool: readStorageJSON("FBC_elPool", []),
            colPool: readStorageJSON("FBC_colPool", []),
            dLeagues: readStorageJSON("FBC_dLeagues", []),
            dTournaments: readStorageJSON("FBC_dTournaments", []),
            loadedLeagues: readStorageJSON("FBC_loadedLeagues", []),
            loadedCups: readStorageJSON("FBC_loadedCups", []),
            activeLeague: localStorage.getItem("FBC_activeLeague") || "",
            finshedLeagues: readStorageJSON("FBC_finshedLeagues", []),
            seasonCalendar: readStorageJSON("FBC_seasonCalendar", {}),
            currentSeason: currentSeasonVal,
            currentYear: currentYearVal,
            firstYear: parseInt(localStorage.getItem("FBC_firstYear"), 10) || currentYearVal,
            isSeasonOver: localStorage.getItem("FBC_isSeasonOver") === "true",
            userRandomness: parseFloat(localStorage.getItem("FBC_userRandomness") || "13.5"),
            show_color_in_match_list: localStorage.getItem("FBC_show_color_in_match_list") === "true",
            debugFlags: readStorageJSON("FBC_debug_flags", {}),
            autoSkipped: [],
            trophyWinners: readStorageJSON("FBC_trophyWinners", {})
        }
    };

    localStorage.setItem(getSaveSlotKey(1), JSON.stringify(payload));
    legacyKeys.forEach(k => localStorage.removeItem(k));
}

function checkForSavefile() {
    migrateLegacySaveToSlot1();
    return getAllSaveSlots().some(slot => slot.exists);
}

function serialize_club_array(array) {
    return array.map((club, index) => {
        try {
            return {
                name: club.name,
                displayName: club.displayName,
                logoURL: club.logoURL,
                leagueStats: club.leagueStats,
                matches: club.matches.map(match => ({
                    homeClub: match.homeClub.name,
                    awayClub: match.awayClub.name,
                    homeGoals: match.homeGoals,
                    awayGoals: match.awayGoals,
                    leagueName: match.league.name,
                    played: match.played
                })),
                hardcodedRating: club.hardcodedRating,

                trophies: club.trophies,

                highestVictorySpan: club.highestVictorySpan,
                highestVictoryGoals: club.highestVictoryGoals,
                highestVictoryMatch: club.highestVictoryMatch ? {
                    homeClub: club.highestVictoryMatch.homeClub?.name,
                    awayClub: club.highestVictoryMatch.awayClub?.name,
                    homeGoals: club.highestVictoryMatch.homeGoals,
                    awayGoals: club.highestVictoryMatch.awayGoals,
                    leagueName: club.highestVictoryMatch.league?.name,
                    played: club.highestVictoryMatch.played
                } : null,

                highestLossSpan: club.highestLossSpan,
                highestLossGoals: club.highestLossGoals,
                highestLossMatch: club.highestLossMatch ? {
                    homeClub: club.highestLossMatch.homeClub?.name,
                    awayClub: club.highestLossMatch.awayClub?.name,
                    homeGoals: club.highestLossMatch.homeGoals,
                    awayGoals: club.highestLossMatch.awayGoals,
                    leagueName: club.highestLossMatch.league?.name,
                    played: club.highestLossMatch.played
                } : null,

                totalGoals: club.totalGoals,
                totalMatches: club.totalMatches,
                totalVictories: club.totalVictories,
                totalDefeats: club.totalDefeats,
                totalDraws: club.totalDraws,

                currentLeagueLevel: club.currentLeagueLevel,

                seasonalPositions: club.seasonalPositions,
                historicalPositions: club.historicalPositions,
                historicalPositionsMainLeague: club.historicalPositionsMainLeague
            };
        } catch (error) {
            console.error(`Error in club at index ${index}:`, club);
            console.error(error);
            return null; // Return null or handle it gracefully
        }
    });
}

function unserialize_club_array(array) {
    if (!Array.isArray(array)) return [];
    return array.map(c => {
        try {
            const club = new Club(c.name, c.hardcodedRating);
            club.displayName = c.displayName || c.name;
            club.logoURL = c.logoURL;
            club.leagueStats = c.leagueStats || {};
            club.matches = c.matches || [];

            club.trophies = c.trophies || {};

            club.highestVictoryGoals = c.highestVictoryGoals;
            club.highestVictorySpan = c.highestVictorySpan;
            club.highestVictoryMatch = c.highestVictoryMatch;

            club.highestLossSpan = c.highestLossSpan;
            club.highestLossGoals = c.highestLossGoals;
            club.highestLossMatch = c.highestLossMatch;

            club.totalGoals = c.totalGoals;
            club.totalMatches = c.totalMatches;
            club.totalVictories = c.totalVictories;
            club.totalDefeats = c.totalDefeats;
            club.totalDraws = c.totalDraws;

            club.currentLeagueLevel = c.currentLeagueLevel;

            club.seasonalPositions = c.seasonalPositions || {};
            club.historicalPositions = c.historicalPositions || {};
            club.historicalPositionsMainLeague = c.historicalPositionsMainLeague || [];
            return club;
        } catch (error) {
            console.error(`Error in club:`, c, error);
            return null;
        }
    }).filter(Boolean);
}

/** Safely parse a JSON value from localStorage, returning fallback on missing/corrupt data. */
function readStorageJSON(key, fallback) {
    const raw = localStorage.getItem(key);
    if (raw === null || raw === "") return fallback;
    try {
        return JSON.parse(raw);
    } catch (error) {
        console.warn(`Failed to parse localStorage key "${key}":`, error);
        return fallback;
    }
}


function serializeGameState() {
    const serializedLeagues = dLeagues.map(league => ({
        name: league.name,
        clubs: league.clubs.map(c => c.name),
        sortedClubs: league.sortedClubs,
        promotePositions: league.promotePositions,
        promotePlayoffs: league.promotePlayoffs,
        relegatePositions: league.relegatePositions,
        relegatePlayoffs: league.relegatePlayoffs,
        CLPositions: league.CLPositions,
        ELPositions: league.ELPositions,
        CoLPositions: league.CoLPositions,
        association: league.association,
        level: league.level,
        hasChampion: league.hasChampion,
        terms: league.terms,
        crntweek: league.crntweek,
        lastShownMatchIndex: activeLeague && league.name === activeLeague.name
            ? (league.isInKnockoutPhase
                ? league.lastShownMatchIndex - league.knockoutTeamsList.length / 2
                : league.lastShownMatchIndex - league.clubs.length / 2)
            : league.lastShownMatchIndex,
        knockoutTeams: league.knockoutTeams,
        knockoutTeamsList: league.knockoutTeamsList,
        isInKnockoutPhase: league.isInKnockoutPhase,
        knockoutRounds: (league.knockoutRounds || []).map(r => ({
            label: r.label,
            matches: r.matches.map(m => ({
                home: m.home?.name || null,
                away: m.away?.name || null,
                homeGoals: m.homeGoals,
                awayGoals: m.awayGoals,
                winner: m.winner?.name || null,
                penalties: Boolean(m.penalties)
            }))
        })),
        matchLimit: league.matchLimit,
        matchdaysThisSeason: league.matchdaysThisSeason,
        matchdaysPlayed: league.matchdaysPlayed,
        playable: league.playable,
        matchplan: league.matchplan.map(match => [
            match[0]?.name || null,
            match[1]?.name || null
        ]),
    }));

    const serializedTournaments = dTournaments.map(tournament => ({
        name: tournament.name,
        clubs: tournament.clubs.map(c => c.name),
        remainingClubs: tournament.remainingClubs.map(c => c.name),
        HasThirdPlace: tournament.HasThirdPlace,
        country: tournament.country,
        totalRounds: tournament.totalRounds,
        matchplan: tournament.matchplan.map(m => [m[0]?.name, m[1]?.name]),
        crntweek: tournament.crntweek,
        rounds: (tournament.rounds || []).map(r => ({
            label: r.label,
            matches: r.matches.map(m => ({
                home: m.home?.name || null,
                away: m.away?.name || null,
                homeGoals: m.homeGoals,
                awayGoals: m.awayGoals,
                winner: m.winner?.name || null,
                penalties: Boolean(m.penalties)
            }))
        }))
    }));

    return {
        dClubs: serialize_club_array(dClubs),
        clPool: serialize_club_array(clPool),
        elPool: serialize_club_array(elPool),
        colPool: serialize_club_array(colPool),
        dLeagues: serializedLeagues,
        dTournaments: serializedTournaments,
        loadedLeagues: (loadedLeagues || []).map(l => l.name),
        loadedCups: (loadedCups || []).map(c => c.name),
        activeLeague: activeLeague?.name || "",
        finshedLeagues: (finshedLeagues || []).map(l => l.name),
        seasonCalendar: {
            partakingLeagues: seasonCalendar?.partakingLeagues.map(l => l.name) || [],
            calendar: seasonCalendar?.Calendar || [],
            calendarIndex: seasonCalendar?.calendarIndex || 0
        },
        currentSeason: Number(currentSeason) || 1,
        currentYear: Number(currentYear) || latestYear,
        firstYear: Number(firstYear) || Number(currentYear) || latestYear,
        isSeasonOver: Boolean(isSeasonOver),
        userRandomness: Number(userRandomness) || 13.5,
        show_color_in_match_list: Boolean(show_color_in_match_list),
        debugFlags: {
            fast_skip: debug_fast_skip,
            console_tables: debug_console_tables,
            log_everything: debug_log_everything
        },
        autoSkipped: [...autoSkipped],
        trophyWinners
    };
}

function saveToStorage(slot = activeSaveSlot, metaOverrides = null) {
    activeSaveSlot = slot;
    if (metaOverrides) {
        if (metaOverrides.name !== undefined) {
            activeSaveName = metaOverrides.name.trim() || `Save Slot ${slot}`;
        }
        if (metaOverrides.description !== undefined) {
            activeSaveDescription = metaOverrides.description.trim();
        }
    } else {
        const existing = getSaveSlotMeta(slot);
        if (existing.exists) {
            activeSaveName = existing.name;
            activeSaveDescription = existing.description;
        } else if (!activeSaveName) {
            activeSaveName = `Save Slot ${slot}`;
        }
    }

    const payload = {
        version: 2,
        slot,
        name: activeSaveName,
        description: activeSaveDescription,
        updatedAt: new Date().toISOString(),
        season: Number(currentSeason) || 1,
        year: Number(currentYear) || latestYear,
        state: serializeGameState()
    };

    localStorage.setItem(getSaveSlotKey(slot), JSON.stringify(payload));
}

function restoreGameState(state) {
    dClubs = unserialize_club_array(state.dClubs);
    clPool = unserialize_club_array(state.clPool);
    elPool = unserialize_club_array(state.elPool);
    colPool = unserialize_club_array(state.colPool);

    const leagueData = state.dLeagues || [];
    dLeagues = leagueData.map(ld => {
        const league = new League(
            ld.name,
            [],
            ld.matchLimit,
            ld.promotePositions,
            ld.promotePlayoffs,
            ld.relegatePositions,
            ld.relegatePlayoffs,
            ld.CLPositions,
            ld.ELPositions,
            ld.CoLPositions,
            ld.association,
            ld.level,
            ld.hasChampion,
            ld.terms,
            ld.playable,
            ld.knockoutTeams
        );

        Object.assign(league, {
            sortedClubs: ld.sortedClubs,
            crntweek: ld.crntweek,
            lastShownMatchIndex: ld.lastShownMatchIndex,
            knockoutTeamsList: ld.knockoutTeamsList,
            isInKnockoutPhase: ld.isInKnockoutPhase,
            knockoutRounds: (ld.knockoutRounds || []).map(r => ({
                label: r.label,
                matches: (r.matches || []).map(m => ({
                    home: findClubObjByName(m.home),
                    away: findClubObjByName(m.away),
                    homeGoals: m.homeGoals,
                    awayGoals: m.awayGoals,
                    winner: findClubObjByName(m.winner),
                    penalties: Boolean(m.penalties)
                })).filter(m => m.home && m.away)
            })),
            matchdaysPlayed: ld.matchdaysPlayed,
            matchdaysThisSeason: ld.matchdaysThisSeason
        });

        league.matchplan = (ld.matchplan || []).map(matchPair => [
            findClubObjByName(matchPair[0]),
            findClubObjByName(matchPair[1])
        ]);

        return league;
    });

    const tournamentData = state.dTournaments || [];
    dTournaments = tournamentData.map(td => {
        const clubs = (td.clubs || []).map(findClubObjByName).filter(Boolean);
        const cup = new Cup(td.name, clubs, td.HasThirdPlace, td.country);

        Object.assign(cup, {
            remainingClubs: (td.remainingClubs || []).map(findClubObjByName).filter(Boolean),
            totalRounds: td.totalRounds,
            matchplan: (td.matchplan || []).map(m => [
                findClubObjByName(m[0]),
                findClubObjByName(m[1])
            ]),
            crntweek: td.crntweek,
            rounds: (td.rounds || []).map(r => ({
                label: r.label,
                matches: (r.matches || []).map(m => ({
                    home: findClubObjByName(m.home),
                    away: findClubObjByName(m.away),
                    homeGoals: m.homeGoals,
                    awayGoals: m.awayGoals,
                    winner: findClubObjByName(m.winner),
                    penalties: Boolean(m.penalties)
                })).filter(m => m.home && m.away)
            }))
        });

        return cup;
    });

    dLeagues.forEach(league => {
        const ld = leagueData.find(item => item.name === league.name);
        league.clubs = (ld?.clubs || []).map(findClubObjByName).filter(Boolean);
    });

    getAllClubs().forEach(club => {
        const matchSignatures = new Set();
        const restoredMatches = [];

        (club.matches || []).forEach((match, index) => {
            if (!match || typeof match.homeClub !== 'string' || typeof match.awayClub !== 'string') {
                if (debug_log_everything) console.warn(`Invalid match data at index ${index} for ${club.name}:`, match);
                return;
            }

            const matchSignature = `${match.homeClub}-${match.awayClub}-${match.leagueName}-${match.homeGoals}-${match.awayGoals}`;
            if (matchSignatures.has(matchSignature)) return;

            const homeClub = findClubObjByName(match.homeClub);
            const awayClub = findClubObjByName(match.awayClub);
            if (!homeClub || !awayClub) return;

            matchSignatures.add(matchSignature);
            restoredMatches.push(new Match(
                homeClub,
                awayClub,
                match.homeGoals,
                match.awayGoals,
                match.leagueName,
                match.played
            ));
        });

        if (club.highestVictoryMatch) {
            club.highestVictoryMatch = new Match(
                findClubObjByName(club.highestVictoryMatch.homeClub),
                findClubObjByName(club.highestVictoryMatch.awayClub),
                club.highestVictoryMatch.homeGoals,
                club.highestVictoryMatch.awayGoals,
                club.highestVictoryMatch.leagueName,
                club.highestVictoryMatch.played
            );
        }

        if (club.highestLossMatch) {
            club.highestLossMatch = new Match(
                findClubObjByName(club.highestLossMatch.homeClub),
                findClubObjByName(club.highestLossMatch.awayClub),
                club.highestLossMatch.homeGoals,
                club.highestLossMatch.awayGoals,
                club.highestLossMatch.leagueName,
                club.highestLossMatch.played
            );
        }

        club.matches = restoredMatches;
    });

    loadedLeagues = (state.loadedLeagues || [])
        .map(name => dLeagues.find(l => l.name === name))
        .filter(Boolean);

    loadedCups = (state.loadedCups || [])
        .map(name => dTournaments.find(t => t.name === name))
        .filter(Boolean);

    const activeName = state.activeLeague;
    activeLeague = dLeagues.find(l => l.name === activeName) ||
                  dTournaments.find(t => t.name === activeName);

    finshedLeagues = (state.finshedLeagues || [])
        .map(name => dLeagues.find(l => l.name === name))
        .filter(Boolean);

    const calendarData = state.seasonCalendar || {};
    const partakingLeagues = (calendarData.partakingLeagues || [])
        .map(name => dLeagues.find(l => l.name === name) || dTournaments.find(t => t.name === name))
        .filter(Boolean);

    seasonCalendar = new Calendar();
    seasonCalendar.partakingLeagues = partakingLeagues;
    if (calendarData.calendar) seasonCalendar.Calendar = calendarData.calendar;
    if (calendarData.calendarIndex !== undefined) seasonCalendar.calendarIndex = calendarData.calendarIndex;

    currentSeason = parseInt(state.currentSeason, 10) || 1;
    currentYear = parseInt(state.currentYear, 10) || latestYear;
    firstYear = parseInt(state.firstYear, 10) || currentYear;
    seasonManager = new SeasonManager();

    isSeasonOver = Boolean(state.isSeasonOver);
    userRandomness = parseFloat(state.userRandomness ?? 13.5);
    show_color_in_match_list = Boolean(state.show_color_in_match_list);

    const debugFlags = state.debugFlags || {};
    debug_fast_skip = debugFlags.fast_skip || false;
    debug_console_tables = debugFlags.console_tables || false;
    debug_log_everything = debugFlags.log_everything || false;

    autoSkipped = Array.isArray(state.autoSkipped) ? [...state.autoSkipped] : [];
    trophyWinners = state.trophyWinners || {};
}

function loadFromStorage(slot = activeSaveSlot) {
    migrateLegacySaveToSlot1();
    const payload = getSaveSlotData(slot);
    if (!payload || !payload.state) {
        console.warn(`No save data found in slot ${slot}.`);
        return false;
    }

    activeSaveSlot = slot;
    activeSaveName = payload.name || `Save Slot ${slot}`;
    activeSaveDescription = payload.description || "";

    restoreGameState(payload.state);

    updateDropdownOptions();
    document.getElementById('checkboxContainer').style.display = "none";
    document.getElementById('FlagGrid').style.display = "none";
    document.getElementById('editButton').style.display = "none";
    document.getElementById('savingIndicator').style.display = "none";
    document.getElementById('loadButton').style.display = "none";
    document.getElementById('timetravelButton').style.display = "none";
    document.getElementById('datapackButton').style.display = "none";
    if (seasonCalendar && seasonCalendar.Calendar && seasonCalendar.Calendar.length > 0) {
        enterCalendarCompetition(false);
    } else if (activeLeague) {
        if (activeLeague instanceof League) {
            showMatches(activeLeague.name);
            updateTabel(activeLeague.getSortedClubs(), activeLeague);
        } else {
            switchToCup(activeLeague);
        }
    }

    applyLogosFromStorage();
    console.log(`Game state loaded successfully from slot ${slot} ("${activeSaveName}")!`);
    return true;
}

/** Return all clubs across domestic and international pools. */
function getAllClubs() {
    return [
        ...dClubs,
        ...clPool,
        ...elPool,
        ...colPool
    ];
}

function findClubObjByName(name) {
    return getAllClubs().find(c => c.name === name);
}

function findClubObjByDisplayName(name) {
    return getAllClubs().find(c => c.displayName === name);
}

function showInfo(flag, country) {
    let container = flag.parentElement;
    Array.from(container.children).forEach(child => child.classList.remove("selectedFlag"));
    let infoElement = container.querySelector('.info');
    if(infoElement)infoElement.remove();

    container.appendChild(createInfoBox(country));

    flag.classList.add("selectedFlag");
}

function createInfoBox(country) {
    checkboxContainer = document.createElement('div');
    if(window.innerWidth>=600)checkboxContainer.style.left = "460px";
    else checkboxContainer.style.left = "0px";
    checkboxContainer.style.display = 'block';
    checkboxContainer.className = 'info';

    // Set up checkbox container for playable leagues
    for (let i = 0; i < dLeagues.length; i++) {
        if(country=="Germany") if (dLeagues[i].playable == false || dLeagues[i].association != "DFB") continue;
        if(country=="Croatia") if (dLeagues[i].playable == false || dLeagues[i].association != "HNS") continue;
        if(country=="Spain") if (dLeagues[i].playable == false || dLeagues[i].association != "ESP") continue;
        if(country=="England") if (dLeagues[i].playable == false || dLeagues[i].association != "ENG") continue;
        if(country=="Italy") if (dLeagues[i].playable == false || dLeagues[i].association != "ITA") continue;
        if(country=="France") if (dLeagues[i].playable == false || dLeagues[i].association != "FRA") continue;
        if(country=="Netherlands") if (dLeagues[i].playable == false || dLeagues[i].association != "NED") continue;
        if(country=="Turkey") if (dLeagues[i].playable == false || dLeagues[i].association != "TUR") continue;
        if(country=="UEFA") if (dLeagues[i].playable == false || dLeagues[i].association != "UCL" && dLeagues[i].association != "UEL" && dLeagues[i].association != "UCoL") continue;

        const checkbox = document.createElement('input');
        checkbox.classList.add("win95-checkbox");
        checkbox.type = 'checkbox';
        checkbox.id = 'checkbox' + i;
        checkbox.name = 'checkbox';
        checkbox.value = dLeagues[i].name;
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                loadedLeagues.push(dLeagues[i]);
            } else {
                loadedLeagues = loadedLeagues.filter(league => league.name !== dLeagues[i].name);
            }
            const startButton = document.getElementById("startbutton");
            if(loadedLeagues.length>= 1 || loadedCups.length >= 1){
                startButton.style.display = "block";
                if((loadedCups.length+loadedLeagues.length)>1)startButton.textContent = "⚽ Start Game ("+ (loadedLeagues.length + loadedCups.length) + " Competitions selected)"
                else if((loadedCups.length+loadedLeagues.length)==1)startButton.textContent = "⚽ Start Game ("+ (loadedLeagues.length + loadedCups.length) + " Competition selected)"
            }
            else startButton.style.display = "none";
        });
        const label = document.createElement('label');
        label.htmlFor = 'checkbox' + i;
        label.textContent = dLeagues[i].name;
        if(loadedLeagues.find(league => league.name === dLeagues[i].name)) checkbox.checked = true;
        checkboxContainer.appendChild(checkbox);
        checkboxContainer.appendChild(label);
        checkboxContainer.appendChild(document.createElement('br'));
    }

    // Set up checkbox container for playable cups
    for (let i = 0; i < dTournaments.length; i++) {
        if(dTournaments[i].country != country) continue;
        // Assuming dTournaments is an array of cup objects similar to dLeagues
        const checkbox = document.createElement('input');
        checkbox.classList.add("win95-checkbox");
        checkbox.type = 'checkbox';
        checkbox.id = 'cupCheckbox' + i;
        checkbox.name = 'cupCheckbox';
        checkbox.value = dTournaments[i].name;
        checkbox.addEventListener('change', function() {
            if (this.checked) {
                loadedCups.push(dTournaments[i]);
            } else {
                loadedCups = loadedCups.filter(cup => cup.name !== dTournaments[i].name);
            }
            const startButton = document.getElementById("startbutton");
            if(loadedLeagues.length>= 1 || loadedCups.length >= 1){
                startButton.style.display = "block";
                if((loadedCups.length+loadedLeagues.length)>1)startButton.textContent = "⚽ Start Game ("+ (loadedLeagues.length + loadedCups.length) + " Competitions selected)"
                else if((loadedCups.length+loadedLeagues.length)==1)startButton.textContent = "⚽ Start Game ("+ (loadedLeagues.length + loadedCups.length) + " Competition selected)"
            }
            else startButton.style.display = "none";
        });
        const label = document.createElement('label');
        label.htmlFor = 'cupCheckbox' + i;
        label.textContent = dTournaments[i].name;
        if(loadedCups.find(cup => cup.name === dTournaments[i].name)) checkbox.checked = true;
        checkboxContainer.appendChild(checkbox);
        checkboxContainer.appendChild(label);
        checkboxContainer.appendChild(document.createElement('br'));
    }

    return checkboxContainer;
}

function openEditMode() {
    //collect all clubs from dClubs and all pools
    const allClubs = [...dClubs];
    [clPool, elPool, colPool].forEach(pool => {
        pool.forEach(club => {
            if (!allClubs.find(c => c.name === club.name)) {
                allClubs.push(club);
            }
        });
    });

    const sortedClubs = allClubs.sort((a, b) => a.name.localeCompare(b.name));

    //create the search container
    const searchContainer = document.createElement('div');
    searchContainer.style.marginTop = "-25px";

    //add search input
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.classList.add('popup-input');
    searchInput.style.width = '95%';
    searchInput.placeholder = 'Search clubs...';
    searchInput.style.marginBottom = "7px";

    //create club list container
    const clubList = document.createElement('div');
    clubList.style.maxHeight = '60vh';
    clubList.style.overflowY = 'auto';

    //function to filter clubs
    const filterClubList = (searchTerm) => {
        const filtered = sortedClubs.filter(club => 
            club.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        clubList.innerHTML = '';
        filtered.forEach(club => {
            const clubItem = document.createElement('div');
            clubItem.style.padding = '8px';
            clubItem.style.cursor = 'pointer';
            clubItem.style.borderBottom = '1px solid #ddd';
            clubItem.textContent = club.displayName;
            clubItem.addEventListener('click', () => showClubProfile(club));
            clubList.appendChild(clubItem);
        });
    };

    //initial population
    filterClubList('');

    //add input listener
    searchInput.addEventListener('input', (e) => {
        filterClubList(e.target.value);
    });

    //append to container
    searchContainer.appendChild(searchInput);
    searchContainer.appendChild(clubList);

    //show popup with club list
    createPopup(
        "Edit Mode - Select Club",
        "",
        1,
        ["Close"],
        [closePopup],
        [searchContainer]
    );
    searchInput.focus();
}

function showClubProfile(club) {
    const profileContainer = document.createElement('div');
    
    // Club Name
    const nameHeader = document.createElement('input');
    nameHeader.value = club.displayName;
    nameHeader.classList.add('popup-input');
    nameHeader.style.width = '95%';
    nameHeader.onkeyup = function() {club.displayName = this.value};
    profileContainer.appendChild(nameHeader);

    profileContainer.appendChild(document.createElement('br'));
    profileContainer.appendChild(document.createElement('br'));

    //Club Logo
    const logo = document.createElement('img');
    logo.src = club.logoURL;
    logo.style.height = '100px';
    logo.style.width = 'auto';
    profileContainer.appendChild(logo);

    // Club Logo edit textinput
    const logoWarning = document.createElement('p');
    logoWarning.style.color = 'red';
    logoWarning.textContent = 'Uploading too many custom Logos can break things.';
    profileContainer.appendChild(logoWarning);
    const logoInput = document.createElement('input');
    logoInput.type = 'file';
    logoInput.classList.add('win95-button');
    logoInput.accept = 'image/*';
    logoInput.addEventListener('change', () => {
        const file = logoInput.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                logo.src = e.target.result;
                club.logoURL = logo.src;
            };
            reader.readAsDataURL(file);
        }
    });
    profileContainer.appendChild(logoInput);

    // Leagues List
    const leaguesHeader = document.createElement('h3');
    // Get leagues from leagueStats
    const leagues = Object.keys(club.leagueStats);
    if(leagues.length>=1)leaguesHeader.textContent = 'Participating Leagues:';
    profileContainer.appendChild(leaguesHeader);

    const leaguesList = document.createElement('ul');

    // Find leagues that include the club
    dLeagues.forEach(league => {
        if (league.clubs.includes(club)) {
            if (!leagues.includes(league.name)) {
                leagues.push(league.name);
            }
        }
    });
    
    leagues.forEach(leagueName => {
        const li = document.createElement('li');
        li.textContent = leagueName;
        leaguesList.appendChild(li);
    });

    // Back button
    const backButton = document.createElement('button');
    backButton.textContent = 'Back to List';
    backButton.style.marginTop = '16px';
    backButton.onclick = () => {
        closePopup();
        openEditMode();
    };

    profileContainer.appendChild(leaguesList);

    closePopup();
    createPopup("Club Profile", "", 1, ["Back"], [function(){closePopup();openEditMode();}], [profileContainer]);
}

// Independent Poisson model for match simulation.
//
// Each team's expected goals are derived from the base rates (calibrated to
// real European football) scaled by the rating ratio. Home advantage is baked
// into the asymmetric base rates (1.55 home / 1.15 away) rather than a
// separate multiplier — this avoids double-counting.
//
// Form variance is a symmetric [0.82, 1.18] multiplier applied independently
// to each team, capturing day-to-day performance variation without biasing
// the long-run outcome distribution.
//
// Removed from the old version: penalty bonus (double-counted scoring),
// red-card goal subtraction (wrong direction — red cards reduce scoring
// ability during the match, already captured by Poisson variance), momentum
// comeback bonus (biased close scorelines), and the "crazy match" hack
// (added equal goals to both teams regardless of strength). The Poisson
// distribution already produces all of these phenomena naturally.
function simulateMatch(homeTeamName, awayTeamName) {
    const homeTeam = findClubObjByDisplayName(homeTeamName);
    const awayTeam = findClubObjByDisplayName(awayTeamName);
    if (!homeTeam || !awayTeam) { console.error("Team not found"); return null; }

    const { homeGoals, awayGoals, homeLambda, awayLambda } = simulateMatchGoals(
        homeTeam.hardcodedRating,
        awayTeam.hardcodedRating
    );

    if (debug_log_everything) {
        console.log(`Sim: ${homeTeamName} (λ=${homeLambda.toFixed(2)}) ${homeGoals}–${awayGoals} ${awayTeamName} (λ=${awayLambda.toFixed(2)})`);
    }

    return { homeTeam: homeTeamName, awayTeam: awayTeamName, homeGoals, awayGoals };
}


// Poisson distribution implementation
function poisson(lambda) {
    const L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    while (p > L) {
        k++;
        p *= Math.random();
    }
    return k - 1;
}

function simulateAll(){
    //from all the elements on screen get all teamInput elements and create matches (first and second, third and fourth etc.)
    const teamInputs = document.querySelectorAll('.teamInput');
    const matches = [];
    for (let i = 0; i < teamInputs.length; i += 2) {
        matches.push(simulateMatch(teamInputs[i].value, teamInputs[i + 1].value));
    }
    
    //now put the match results back into the goalInput fields
    const goalInputs = document.querySelectorAll('.goalInput');
    for (let i = 0; i < goalInputs.length; i += 2) {
        goalInputs[i].value = matches[i / 2].homeGoals;
        goalInputs[i + 1].value = matches[i / 2].awayGoals;
    }
}


function makeDraggable(windowDiv, headerEl, closeButton) {
    let isDragging = false;
    let currentX, currentY, initialX, initialY;

    const rect = windowDiv.getBoundingClientRect();
    currentX = rect.left;
    currentY = rect.top;

    function onMousedown(e) {
        if (e.target === closeButton) return;
        initialX = e.clientX - currentX;
        initialY = e.clientY - currentY;
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;
        windowDiv.style.left = `${currentX}px`;
        windowDiv.style.top = `${currentY}px`;
        isDragging = true;
        windowDiv.style.transform = 'none';
        document.querySelectorAll('.win95-window').forEach(w => w.style.zIndex = '1000');
        windowDiv.style.zIndex = '9999';
    }

    function onMousemove(e) {
        if (!isDragging) return;
        e.preventDefault();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;
        windowDiv.style.left = `${currentX}px`;
        windowDiv.style.top = `${currentY}px`;
    }

    function onMouseup() { isDragging = false; }

    headerEl.addEventListener('mousedown', onMousedown);
    document.addEventListener('mousemove', onMousemove);
    document.addEventListener('mouseup', onMouseup);

    return () => {
        document.removeEventListener('mousemove', onMousemove);
        document.removeEventListener('mouseup', onMouseup);
    };
}

/** Create a draggable Win95-style popup window with a title bar and close button. */
function createWin95PopupWindow(titleText) {
    const windowDiv = document.createElement('div');
    windowDiv.className = 'win95-window';

    const header = document.createElement("h1");
    header.textContent = titleText;
    header.classList.add("win95-window-title");

    const closeButton = document.createElement("button");
    closeButton.textContent = "X";
    closeButton.classList.add("win95-close");
    header.appendChild(closeButton);

    const contentDiv = document.createElement('div');
    contentDiv.className = 'win95-content';

    windowDiv.appendChild(header);
    windowDiv.appendChild(contentDiv);
    document.body.appendChild(windowDiv);

    const cleanupDrag = makeDraggable(windowDiv, header, closeButton);
    closeButton.onclick = () => {
        document.body.removeChild(windowDiv);
        cleanupDrag();
    };

    return { windowDiv, contentDiv };
}

function showSeasonalDiagram(list, leagueName, clubname = "Diagram") {
    const positions = list || [];
    const leagueObj = dLeagues.find(league => league.name === leagueName);
    if (!leagueObj) throw new Error(`League ${leagueName} not found in dLeagues.`);

    const height = leagueObj.clubs.length;
    const width = Math.min((leagueObj.clubs.length - 1) * leagueObj.terms, leagueObj.matchLimit);

    const { contentDiv } = createWin95PopupWindow(findClubObjByName(clubname)?.displayName || clubname);

    const gridDiv = document.createElement('div');
    gridDiv.className = 'diagram-grid';
    gridDiv.style.gridTemplateColumns = `repeat(${width}, 20px)`;
    gridDiv.style.gridTemplateRows = `repeat(${height}, 20px)`;
    gridDiv.style.maxWidth = '800px';
    gridDiv.style.maxHeight = '500px';
    gridDiv.style.overflow = 'auto';

    for (let row = 0; row < height; row++) {
      for (let col = 0; col < width; col++) {
        const cell = document.createElement('div');
        cell.className = 'grid-cell';
        if (col < positions.length) {
          const n = positions[col];
          if (row == n - 1) {
              cell.style.color = 'white';
              cell.style.alignContent = 'center';
              cell.style.textAlign = 'center';
              cell.textContent = n;
          }
          if (row >= n - 1) {
            cell.classList.add('filled');
          }
        }
        gridDiv.appendChild(cell);
      }
    }

    contentDiv.appendChild(gridDiv);
}

function drawDiagramGridAndAxes(ctx, canvasElement, padding, width, height, count, stepX) {
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
        const y = padding + (height * i) / 5;
        ctx.beginPath();
        ctx.moveTo(padding, y);
        ctx.lineTo(canvasElement.width - padding, y);
        ctx.stroke();
    }

    for (let i = 0; i < count; i++) {
        const x = padding + stepX * i;
        ctx.beginPath();
        ctx.moveTo(x, padding);
        ctx.lineTo(x, canvasElement.height - padding);
        ctx.stroke();
    }

    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, canvasElement.height - padding);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(padding, canvasElement.height - padding);
    ctx.lineTo(canvasElement.width - padding, canvasElement.height - padding);
    ctx.stroke();
}

function drawDiagramDividingLines(ctx, canvasElement, rawData, padding, height, stepX, minValue, valueRange) {
    ctx.strokeStyle = '#e0a4a4ff';

    if (diagram_dividing_lines === "horizontal") {
        const { boundaries } = getHistoricalLevelLayout(rawData);
        boundaries.forEach(boundary => {
            const y = padding + ((boundary - minValue) / valueRange) * height;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvasElement.width, y);
            ctx.stroke();
        });
    } else if (diagram_dividing_lines === "vertical") {
        for (let i = 1; i < rawData.length; i++) {
            if (rawData[i][0] !== rawData[i - 1][0]) {
                const x = padding + stepX * i - stepX / 2;
                ctx.beginPath();
                ctx.moveTo(x, padding);
                ctx.lineTo(x, canvasElement.height - padding);
                ctx.stroke();
            }
        }
    }

    ctx.strokeStyle = '#0066cc';
}

function drawHistoricalLineDiagram(values, rawData, canvasElement) {
    const ctx = canvasElement.getContext('2d');
    ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    if (values.length === 0) return;

    const padding = 30;
    const width = canvasElement.width - 2 * padding;
    const height = canvasElement.height - 2 * padding;
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const valueRange = maxValue - minValue || 1;
    const stepX = width / (values.length - 1 || 1);

    drawDiagramGridAndAxes(ctx, canvasElement, padding, width, height, values.length, stepX);
    drawDiagramDividingLines(ctx, canvasElement, rawData, padding, height, stepX, minValue, valueRange);

    ctx.strokeStyle = '#0066cc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < values.length; i++) {
        const x = padding + stepX * i;
        const y = padding + ((values[i] - minValue) / valueRange) * height;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#0066cc';
    for (let i = 0; i < values.length; i++) {
        const x = padding + stepX * i;
        const y = padding + ((values[i] - minValue) / valueRange) * height;

        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fill();

        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(rawData[i][1].toString(), x, y - 15);
        ctx.fillStyle = '#0066cc';
    }

    ctx.fillStyle = '#333';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    for (let i = 0; i < values.length; i++) {
        const x = padding + stepX * i;
        ctx.fillText(i + 1, x, canvasElement.height - padding + 20);
    }
}

function showHistoricalDiagram(club) {
    const { contentDiv } = createWin95PopupWindow(club.displayName);

    const canvas = document.createElement('canvas');
    canvas.width = 700;
    canvas.height = 400;
    canvas.style.display = 'block';
    canvas.style.margin = '0 auto';
    contentDiv.appendChild(canvas);

    const rawData = getValidHistoricalEntries(club.historicalPositionsMainLeague);
    const data = transformHistoricalArray(rawData);
    drawHistoricalLineDiagram(data, rawData, canvas);
}

function getValidHistoricalEntries(rawData) {
    if (!Array.isArray(rawData)) return [];
    return rawData
        .map(entry => Array.isArray(entry) ? [Number(entry[0]), Number(entry[1])] : null)
        .filter(entry => entry && Number.isFinite(entry[0]) && entry[0] >= 1 && Number.isFinite(entry[1]) && entry[1] >= 1);
}

function getHistoricalLevelLayout(rawData) {
    const entries = getValidHistoricalEntries(rawData);
    const maxByLevel = new Map();
    entries.forEach(([level, position]) => {
        const currentMax = maxByLevel.get(level);
        if (currentMax === undefined || position > currentMax) {
            maxByLevel.set(level, position);
        }
    });

    const levels = [...maxByLevel.keys()].sort((a, b) => a - b);
    const offsets = new Map();
    const boundaries = [];
    let cumulativeMax = 0;

    levels.forEach((level, index) => {
        offsets.set(level, cumulativeMax);
        cumulativeMax += maxByLevel.get(level);
        // Boundaries sit halfway between the last slot of one division and the first of the next.
        if (index < levels.length - 1) boundaries.push(cumulativeMax + 0.5);
    });

    return { levels, offsets, boundaries };
}

function transformHistoricalArray(arr) {
    const entries = getValidHistoricalEntries(arr);
    const { offsets } = getHistoricalLevelLayout(entries);
    return entries.map(([level, position]) => position + (offsets.get(level) || 0));
}


function travelInTime() {
    //create year display
    const yearDisplay = document.createElement('div');
    yearDisplay.className = 'year-display';
    yearDisplay.innerText = "20" + currentYear;

    //create a slider
    slider = document.createElement("input");
    slider.type = "range";
    slider.min = earliestYear;
    slider.max = latestYear;
    slider.value = currentYear;
    slider.classList.add("popup-slider");
    slider.oninput = function() {
        yearDisplay.innerText = "20" + this.value;
        currentYear = parseInt(this.value);
    }

    //create a container for the slider
    sliderContainer = document.createElement("div");
    sliderContainer.classList.add("popup-slider-container");
    sliderContainer.appendChild(slider);

    //create popup
    createPopup("Travel in Time", "Select a year to travel to", 1, ["Done"], [function () {closePopup();}], [yearDisplay,sliderContainer]);
}

function openDatapacks() {
    const stored = localStorage.getItem("FBC_logopack");
    let logoCount = 0;
    if (stored) {
        try { logoCount = Object.keys(JSON.parse(stored)).length; } catch {}
    }
    const statusDiv = document.createElement('div');
    statusDiv.style.cssText = "text-align:center; margin-bottom:8px; font-size:13px;";
    statusDiv.innerText = logoCount > 0 ? `Logos loaded: ${logoCount}` : "No logopack loaded";

    createPopup("Datapacks", "Upload a .txt logopack to add club logos.", 2,
        ["Upload Logopack", "Download Template"],
        [
            function() { closePopup(); document.getElementById('logopackFileInput').click(); },
            function() { downloadLogoTemplate(); }
        ],
        [statusDiv]
    );
    const dlBtn = document.querySelectorAll('#popup .popup-button')[1];
    if (dlBtn) { dlBtn.innerText = "Download Template"; dlBtn.style.whiteSpace = "nowrap"; dlBtn.style.padding = "5px 10px"; dlBtn.style.marginLeft = "10px"; }
}

function handleLogopackUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const { logoMap, skippedEmpty, total } = parseLogopack(e.target.result);
        const count = Object.keys(logoMap).length;
        if (total === 0) {
            createPopup("Logopack Error", "File appears empty or only has comments.\nFormat: ClubName=\"url\"", 1, ["OK"], [closePopup]);
            return;
        }
        if (count === 0) {
            createPopup("Logopack Error", `Found ${total} line(s) but all URLs were empty.\nFill in the URLs in your file first.`, 1, ["OK"], [closePopup]);
            return;
        }
        localStorage.setItem("FBC_logopack", JSON.stringify(logoMap));
        applyLogos(logoMap);
        createPopup("Logopack Loaded", `${count} logo(s) loaded successfully!`, 1, ["OK"], [closePopup]);
    };
    reader.readAsText(file);
    event.target.value = "";
}

function parseLogopack(text) {
    const logoMap = {};
    let skippedEmpty = 0;
    let total = 0;
    // Strip UTF-8 BOM if present (added by Windows Notepad etc.)
    const cleaned = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
    for (const line of cleaned.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        // Allow optional spaces around =, optional closing quote, or no quotes at all
        const match = trimmed.match(/^(.+?)\s*=\s*"([^"]*)"?\s*$/) ||
                      trimmed.match(/^(.+?)\s*=\s*(\S+)\s*$/);
        if (match) {
            total++;
            const name = match[1].trim();
            const url = match[2].trim();
            if (url) logoMap[name] = url;
            else skippedEmpty++;
        }
    }
    return { logoMap, skippedEmpty, total };
}

function applyLogos(logoMap) {
    if (!logosEnabled) return;
    const allClubs = [...dClubs, ...clPool, ...elPool, ...colPool];
    for (const [name, url] of Object.entries(logoMap)) {
        const club = allClubs.find(c => c.name === name);
        if (club) club.logoURL = url;
    }
}

function applyLogosFromStorage() {
    const stored = localStorage.getItem("FBC_logopack");
    if (!stored) return;
    try {
        applyLogos(JSON.parse(stored));
    } catch {}
}

function downloadLogoTemplate() {
    const clubNames = dClubs.map(c => c.name);
    let content = "# Football Calculator Logopack\n# Format: ClubName=\"https://url-to-logo.png\"\n# Include only the clubs you want.\n\n";
    for (const name of clubNames) {
        content += `${name}=""\n`;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain' }));
    a.download = 'logos_template.txt';
    a.click();
    URL.revokeObjectURL(a.href);
}

//list all the winners of a trophy
function showTrophyWinners(trophyName){
    let trophyWinnersList = trophyWinners[trophyName];
    
    // Create the popup window
    const windowDiv = document.createElement('div');
    windowDiv.className = 'win95-window';
    windowDiv.style.width = "400px";

    // Title bar with club name
    const clubHeader = document.createElement("h1");
    clubHeader.textContent = trophyName+ "s";
    clubHeader.classList.add("win95-window-title");

    // Close button
    const closeButton = document.createElement("button");
    closeButton.textContent = "X";
    closeButton.classList.add("win95-close");
    clubHeader.appendChild(closeButton);

    // Content area
    const contentDiv = document.createElement('div');
    contentDiv.className = 'win95-content';

    //winners list
    const winnersListDiv = document.createElement('div');
    
    winnersListDiv.style.maxWidth = '800px';
    winnersListDiv.style.maxHeight = '500px';
    winnersListDiv.style.overflow = 'auto';
    winnersListDiv.style.backgroundColor = "#c0c0c0";
    //centre text
    winnersListDiv.style.textAlign = "center";

    for (let i = trophyWinnersList.length - 1; i >= 0; i--) {
        const winner = trophyWinnersList[i];
        const listItem = document.createElement('div');
        clubObj = findClubObjByName(winner[0]);
        if(clubObj.logoURL != "EMPTY") listItem.innerHTML = (parseInt(winner[1])+2000) + ": " + `<img src="${clubObj.logoURL}" alt="${clubObj.name} logo" id="clubLogoTable">` + clubObj.displayName + "<br>";
        else listItem.innerHTML = (parseInt(winner[1])+2000) + ": " + clubObj.displayName + "<br>";
        listItem.value=clubObj.displayName;
        listItem.onclick = () => {showHistoricalDiagram(findClubObjByDisplayName(listItem.value));};
        winnersListDiv.appendChild(listItem);
    }

    // Assemble the popup
    windowDiv.appendChild(clubHeader);
    contentDiv.appendChild(winnersListDiv);
    windowDiv.appendChild(contentDiv);
    document.body.appendChild(windowDiv);

    const cleanupDrag = makeDraggable(windowDiv, clubHeader, closeButton);
    closeButton.onclick = () => {
        document.body.removeChild(windowDiv);
        cleanupDrag();
    };
}

function getLocalStorageUsage() {
  let total = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    const value = localStorage.getItem(key);
    total += key.length + value.length;
  }
  // Each character is 2 bytes (UTF-16)
  const bytes = total * 2;
  const kb = bytes / 1024;
  const mb = kb / 1024;
  return { bytes, kb, mb };
}

function getTopRatedClubs(n){
    //look thru all of dClubs rating and print out the top n clubs
    let topRatedClubs = [];
    for (let i = 0; i < dClubs.length; i++) {
        topRatedClubs.push([dClubs[i].name,dClubs[i].hardcodedRating]);
    }
    topRatedClubs.sort((a,b) => b[1] - a[1]);
    return topRatedClubs.slice(0,n);
}

function startGame_saveMode() {
    if (savingEnabled) {
        openSaveSlotModal("save");
    } else {
        startGame();
    }
}

function startGame() {
    //updating the leagues depending on what year it is currently.
    onStartYearUpdated(currentYear);
    populateInternationalLeagues();

    // Cups are built from the starting league compositions, so rebuild them
    // after the start year has adjusted promotions/relegations.
    dTournaments.forEach(cup => cup.resetCup());

    if (loadedLeagues.length < 1 && loadedCups.length < 1) return;

    loadedLeagues.forEach(league => {
        league.sortedClubs = league.init_sortedClubs(league.clubs);
    });

    document.getElementById('checkboxContainer').style.display = "none";
    document.getElementById('FlagGrid').style.display = "none";
    document.getElementById('editButton').style.display = "none";
    document.getElementById('savingIndicator').style.display = "none";
    document.getElementById('loadButton').style.display = "none";
    document.getElementById('timetravelButton').style.display = "none";
    document.getElementById('datapackButton').style.display = "none";
    updateDropdownOptions();

    // Initialize the calendar with the loaded leagues and cups
    seasonCalendar = new Calendar(loadedLeagues);
    seasonManager = new SeasonManager();

    if (loadedCups.length > 0) {
        loadedCups.forEach(cup => {
            seasonCalendar.spreadIntoCalendar(cup.name, cup.totalRounds);
        });
    }

    dropdown.style.display = "none";
    enterCalendarCompetition(true);
}

const dropdown = document.getElementById('LeagueDropdown');
dropdown.addEventListener('change', function() {
    //calls when a league is selected out of the dropdown menu
    showMatches(dropdown.value);
    leagueName = dropdown.value;
    const league = dLeagues.find(leagueObj => leagueObj.name === leagueName);
    activeLeague = league;
    updateTabel(league.getSortedClubs(),league);
    dropdown.style.display = "none";
});

window.onload = function exampleFunction() {
    loadedLeagues = [];
    loadedCups = [];
    applyLogosFromStorage();
    populateInternationalLeagues();

    const startButton = document.createElement('button');
    startButton.id="startbutton";
    startButton.textContent = 'Start Game';
    startButton.addEventListener('click', startGame_saveMode);
    startButton.style.display = "none";
    checkboxContainer.appendChild(startButton);


    let saveFileFound = checkForSavefile();
    if (saveFileFound) {
        //if the user already has a save file, don't enable saving
        savingEnabled = false;
        document.getElementById("savingIndicator").querySelector("img").src = "assets/images/saving_disabled.png"
    }
    else{
        //else its no problem to save, cuz nothing can be overwritten
        savingEnabled = true;
        document.getElementById("savingIndicator").querySelector("img").src = "assets/images/saving_enabled.png"
        document.getElementById("loadButton").style.display = "none";
    }
};