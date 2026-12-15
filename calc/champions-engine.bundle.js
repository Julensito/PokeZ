(function(global){const modules={};
modules["calc"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculate = calculate;
const field_1 = require("./field");
const champions_1 = require("./mechanics/champions");
const gen12_1 = require("./mechanics/gen12");
const gen3_1 = require("./mechanics/gen3");
const gen4_1 = require("./mechanics/gen4");
const gen56_1 = require("./mechanics/gen56");
const gen789_1 = require("./mechanics/gen789");
const MECHANICS = [
    champions_1.calculateChampions,
    gen12_1.calculateRBYGSC,
    gen12_1.calculateRBYGSC,
    gen3_1.calculateADV,
    gen4_1.calculateDPP,
    gen56_1.calculateBWXY,
    gen56_1.calculateBWXY,
    gen789_1.calculateSMSSSV,
    gen789_1.calculateSMSSSV,
    gen789_1.calculateSMSSSV,
];
function calculate(gen, attacker, defender, move, field) {
    return MECHANICS[gen.num](gen, attacker.clone(), defender.clone(), move.clone(), field ? field.clone() : new field_1.Field());
}
//# sourceMappingURL=calc.js.map
};
modules["stats"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const util_1 = require("./util");
const RBY = ['hp', 'atk', 'def', 'spc', 'spe'];
const GSC = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
const ADV = GSC;
const DPP = GSC;
const BW = GSC;
const XY = GSC;
const SM = GSC;
const SS = GSC;
const SV = GSC;
exports.STATS = [[], RBY, GSC, ADV, DPP, BW, XY, SM, SS, SV];
const HP_TYPES = [
    'Fighting', 'Flying', 'Poison', 'Ground', 'Rock', 'Bug', 'Ghost', 'Steel',
    'Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Ice', 'Dragon', 'Dark',
];
const HP = {
    Bug: { ivs: { atk: 30, def: 30, spd: 30 }, dvs: { atk: 13, def: 13 } },
    Dark: { ivs: {}, dvs: {} },
    Dragon: { ivs: { atk: 30 }, dvs: { def: 14 } },
    Electric: { ivs: { spa: 30 }, dvs: { atk: 14 } },
    Fighting: { ivs: { def: 30, spa: 30, spd: 30, spe: 30 }, dvs: { atk: 12, def: 12 } },
    Fire: { ivs: { atk: 30, spa: 30, spe: 30 }, dvs: { atk: 14, def: 12 } },
    Flying: { ivs: { hp: 30, atk: 30, def: 30, spa: 30, spd: 30 }, dvs: { atk: 12, def: 13 } },
    Ghost: { ivs: { def: 30, spd: 30 }, dvs: { atk: 13, def: 14 } },
    Grass: { ivs: { atk: 30, spa: 30 }, dvs: { atk: 14, def: 14 } },
    Ground: { ivs: { spa: 30, spd: 30 }, dvs: { atk: 12 } },
    Ice: { ivs: { atk: 30, def: 30 }, dvs: { def: 13 } },
    Poison: { ivs: { def: 30, spa: 30, spd: 30 }, dvs: { atk: 12, def: 14 } },
    Psychic: { ivs: { atk: 30, spe: 30 }, dvs: { def: 12 } },
    Rock: { ivs: { def: 30, spd: 30, spe: 30 }, dvs: { atk: 13, def: 12 } },
    Steel: { ivs: { spd: 30 }, dvs: { atk: 13 } },
    Water: { ivs: { atk: 30, def: 30, spa: 30 }, dvs: { atk: 14, def: 13 } },
};
exports.Stats = new (class {
    displayStat(stat) {
        switch (stat) {
            case 'hp':
                return 'HP';
            case 'atk':
                return 'Atk';
            case 'def':
                return 'Def';
            case 'spa':
                return 'SpA';
            case 'spd':
                return 'SpD';
            case 'spe':
                return 'Spe';
            case 'spc':
                return 'Spc';
            default:
                throw new Error(`unknown stat ${stat}`);
        }
    }
    shortForm(stat) {
        switch (stat) {
            case 'hp':
                return 'hp';
            case 'atk':
                return 'at';
            case 'def':
                return 'df';
            case 'spa':
                return 'sa';
            case 'spd':
                return 'sd';
            case 'spe':
                return 'sp';
            case 'spc':
                return 'sl';
        }
    }
    getHPDV(ivs) {
        return ((this.IVToDV(ivs.atk) % 2) * 8 +
            (this.IVToDV(ivs.def) % 2) * 4 +
            (this.IVToDV(ivs.spe) % 2) * 2 +
            (this.IVToDV(ivs.spc) % 2));
    }
    IVToDV(iv) {
        return Math.floor(iv / 2);
    }
    DVToIV(dv) {
        return dv * 2;
    }
    EVToStatEXP(ev) {
        return (ev - 1) * (ev - 1) + 1;
    }
    DVsToIVs(dvs) {
        const ivs = {};
        let dv;
        for (dv in dvs) {
            ivs[dv] = exports.Stats.DVToIV(dvs[dv]);
        }
        return ivs;
    }
    calcStat(gen, stat, base, iv, ev, level, nature) {
        if (gen.num < 0 || gen.num > 9)
            throw new Error(`Invalid generation ${gen.num}`);
        if (gen.num === 0)
            return this.calcStatChampions(gen.natures, stat, base, ev, nature);
        if (gen.num < 3)
            return this.calcStatRBY(stat, base, iv, ev, level);
        return this.calcStatADV(gen.natures, stat, base, iv, ev, level, nature);
    }
    calcStatChampions(natures, stat, base, sp, nature) {
        if (stat === 'hp') {
            return base === 1
                ? base
                : base + sp + 75;
        }
        let mods = [undefined, undefined];
        if (nature) {
            const nat = natures.get((0, util_1.toID)(nature));
            mods = [nat === null || nat === void 0 ? void 0 : nat.plus, nat === null || nat === void 0 ? void 0 : nat.minus];
        }
        const n = mods[0] === stat && mods[1] === stat
            ? 1
            : mods[0] === stat
                ? 1.1
                : mods[1] === stat
                    ? 0.9
                    : 1;
        return Math.floor(n * (base + sp + 20));
    }
    calcStatADV(natures, stat, base, iv, ev, level, nature) {
        if (stat === 'hp') {
            return base === 1
                ? base
                : Math.floor(((base * 2 + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
        }
        else {
            let mods = [undefined, undefined];
            if (nature) {
                const nat = natures.get((0, util_1.toID)(nature));
                mods = [nat === null || nat === void 0 ? void 0 : nat.plus, nat === null || nat === void 0 ? void 0 : nat.minus];
            }
            const n = mods[0] === stat && mods[1] === stat
                ? 1
                : mods[0] === stat
                    ? 1.1
                    : mods[1] === stat
                        ? 0.9
                        : 1;
            return Math.floor((Math.floor(((base * 2 + iv + Math.floor(ev / 4)) * level) / 100) + 5) * n);
        }
    }
    calcStatRBY(stat, base, iv, ev, level) {
        return this.calcStatRBYFromDV(stat, base, this.IVToDV(iv), this.EVToStatEXP(ev), level);
    }
    calcStatRBYFromDV(stat, base, dv, statexp, level) {
        if (stat === 'hp') {
            return Math.floor((((base + dv) * 2 + Math.floor((Math.sqrt(statexp - 1) + 1) / 4)) *
                level) / 100) + level + 10;
        }
        else {
            return Math.floor((((base + dv) * 2 + Math.floor((Math.sqrt(statexp - 1) + 1) / 4)) *
                level) / 100) + 5;
        }
    }
    getHiddenPowerIVs(gen, hpType) {
        const hp = HP[hpType];
        if (!hp)
            return undefined;
        return gen.num === 2 ? exports.Stats.DVsToIVs(hp.dvs) : hp.ivs;
    }
    getHiddenPower(gen, ivs) {
        const tr = (num, bits = 0) => {
            if (bits)
                return (num >>> 0) % (2 ** bits);
            return num >>> 0;
        };
        const stats = { hp: 31, atk: 31, def: 31, spe: 31, spa: 31, spd: 31 };
        if (gen.num <= 2) {
            const atkDV = tr(ivs.atk / 2);
            const defDV = tr(ivs.def / 2);
            const speDV = tr(ivs.spe / 2);
            const spcDV = tr(ivs.spa / 2);
            return {
                type: HP_TYPES[4 * (atkDV % 4) + (defDV % 4)],
                power: tr((5 * ((spcDV >> 3) +
                    (2 * (speDV >> 3)) +
                    (4 * (defDV >> 3)) +
                    (8 * (atkDV >> 3))) +
                    (spcDV % 4)) / 2 + 31),
            };
        }
        else {
            let hpTypeX = 0;
            let hpPowerX = 0;
            let i = 1;
            for (const s in stats) {
                hpTypeX += i * (ivs[s] % 2);
                hpPowerX += i * (tr(ivs[s] / 2) % 2);
                i *= 2;
            }
            return {
                type: HP_TYPES[tr(hpTypeX * 15 / 63)],
                power: (gen.num && gen.num < 6) ? tr(hpPowerX * 40 / 63) + 30 : 60,
            };
        }
    }
})();
//# sourceMappingURL=stats.js.map
};
modules["result"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

exports.damageRange = damageRange;
exports.multiDamageRange = multiDamageRange;
const desc_1 = require("./desc");
class Result {
    constructor(gen, attacker, defender, move, field, damage, rawDesc) {
        this.gen = gen;
        this.attacker = attacker;
        this.defender = defender;
        this.move = move;
        this.field = field;
        this.damage = damage;
        this.rawDesc = rawDesc;
    }
    desc() {
        return this.fullDesc();
    }
    range() {
        const [min, max] = damageRange(this.damage);
        return [min, max];
    }
    fullDesc(notation = '%', err = true) {
        return (0, desc_1.display)(this.gen, this.attacker, this.defender, this.move, this.field, this.damage, this.rawDesc, notation, err);
    }
    moveDesc(notation = '%') {
        return (0, desc_1.displayMove)(this.gen, this.attacker, this.defender, this.move, this.damage, notation);
    }
    recovery(notation = '%') {
        return (0, desc_1.getRecovery)(this.gen, this.attacker, this.defender, this.move, this.damage, notation);
    }
    recoil(notation = '%') {
        return (0, desc_1.getRecoil)(this.gen, this.attacker, this.defender, this.move, this.damage, notation);
    }
    kochance(err = true) {
        return (0, desc_1.getKOChance)(this.gen, this.attacker, this.defender, this.move, this.field, this.damage, err);
    }
}
exports.Result = Result;
function damageRange(damage) {
    const range = multiDamageRange(damage);
    if (typeof range[0] === 'number')
        return range;
    const d = range;
    const summedRange = [0, 0];
    for (let i = 0; i < d[0].length; i++) {
        summedRange[0] += d[0][i];
        summedRange[1] += d[1][i];
    }
    return summedRange;
}
function multiDamageRange(damage) {
    if (typeof damage === 'number')
        return [damage, damage];
    if (typeof damage[0] !== 'number') {
        damage = damage;
        const ranges = [[], []];
        for (const damageList of damage) {
            ranges[0].push(damageList[0]);
            ranges[1].push(damageList[damageList.length - 1]);
        }
        return ranges;
    }
    const d = damage;
    if (d.length < 16) {
        return [d, d];
    }
    return [d[0], d[d.length - 1]];
}
//# sourceMappingURL=result.js.map
};
modules["desc"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.display = display;
exports.displayMove = displayMove;
exports.getRecovery = getRecovery;
exports.getRecoil = getRecoil;
exports.getKOChance = getKOChance;
const result_1 = require("./result");
const util_1 = require("./util");
const util_2 = require("./mechanics/util");
function display(gen, attacker, defender, move, field, damage, rawDesc, notation = '%', err = true) {
    const [min, max] = (0, result_1.damageRange)(damage);
    const minDisplay = toDisplay(notation, min, defender.maxHP());
    const maxDisplay = toDisplay(notation, max, defender.maxHP());
    const desc = buildDescription(rawDesc, attacker, defender);
    const damageText = `${min}-${max} (${minDisplay} - ${maxDisplay}${notation})`;
    if (move.category === 'Status' && !move.named('Nature Power'))
        return `${desc}: ${damageText}`;
    const koChanceText = getKOChance(gen, attacker, defender, move, field, damage, err).text;
    return koChanceText ? `${desc}: ${damageText} -- ${koChanceText}` : `${desc}: ${damageText}`;
}
function displayMove(gen, attacker, defender, move, damage, notation = '%') {
    const [min, max] = (0, result_1.damageRange)(damage);
    const minDisplay = toDisplay(notation, min, defender.maxHP());
    const maxDisplay = toDisplay(notation, max, defender.maxHP());
    const recoveryText = getRecovery(gen, attacker, defender, move, damage, notation).text;
    const recoilText = getRecoil(gen, attacker, defender, move, damage, notation).text;
    return `${minDisplay} - ${maxDisplay}${notation}${recoveryText &&
        ` (${recoveryText})`}${recoilText && ` (${recoilText})`}`;
}
function getRecovery(gen, attacker, defender, move, damage, notation = '%') {
    const [minDamage, maxDamage] = (0, result_1.damageRange)(damage);
    let minD;
    let maxD;
    if (move.timesUsed && move.timesUsed > 1) {
        [minD, maxD] = (0, result_1.multiDamageRange)(damage);
    }
    else {
        minD = [minDamage];
        maxD = [maxDamage];
    }
    const recovery = [0, 0];
    let text = '';
    const ignoresShellBell = gen.num === 3 && move.named('Doom Desire', 'Future Sight');
    if (attacker.hasItem('Shell Bell') && !ignoresShellBell) {
        for (let i = 0; i < minD.length; i++) {
            recovery[0] += minD[i] > 0 ? Math.max(Math.round(minD[i] / 8), 1) : 0;
            recovery[1] += maxD[i] > 0 ? Math.max(Math.round(maxD[i] / 8), 1) : 0;
        }
        const maxHealing = Math.round(defender.curHP() / 8);
        recovery[0] = Math.min(recovery[0], maxHealing);
        recovery[1] = Math.min(recovery[1], maxHealing);
    }
    if (move.named('G-Max Finale')) {
        recovery[0] += Math.round(attacker.maxHP() / 6);
        recovery[1] += Math.round(attacker.maxHP() / 6);
    }
    if (move.named('Pain Split')) {
        const average = Math.floor((attacker.curHP() + defender.curHP()) / 2);
        recovery[0] = recovery[1] = average - attacker.curHP();
    }
    if (move.drain) {
        if (attacker.hasAbility('Parental Bond') || move.hits > 1) {
            [minD, maxD] = (0, result_1.multiDamageRange)(damage);
        }
        const percentHealed = move.drain[0] / move.drain[1];
        const attackerHasBigRoot = attacker.hasItem('Big Root');
        let maxDrain = Math.round(defender.curHP() * percentHealed);
        if (attackerHasBigRoot)
            maxDrain = Math.trunc(maxDrain * 5324 / 4096);
        for (let i = 0; i < minD.length; i++) {
            const range = [minD[i], maxD[i]];
            for (const j in recovery) {
                let drained = Math.max(Math.round(range[j] * percentHealed), 1);
                if (attackerHasBigRoot)
                    drained = Math.trunc(drained * 5324 / 4096);
                recovery[j] += Math.min(drained, maxDrain);
            }
        }
    }
    if (recovery[1] === 0)
        return { recovery, text };
    const minHealthRecovered = toDisplay(notation, recovery[0], attacker.maxHP());
    const maxHealthRecovered = toDisplay(notation, recovery[1], attacker.maxHP());
    const change = recovery[0] > 0 ? 'recovered' : 'lost';
    text = `${minHealthRecovered} - ${maxHealthRecovered}${notation} ${change}`;
    return { recovery, text };
}
function getRecoil(gen, attacker, defender, move, damage, notation = '%') {
    const [min, max] = (0, result_1.damageRange)(damage);
    let recoil = [0, 0];
    let text = '';
    const damageOverflow = min > defender.curHP() || max > defender.curHP();
    if (move.recoil) {
        const mod = (move.recoil[0] / move.recoil[1]) * 100;
        let minRecoilDamage, maxRecoilDamage;
        if (damageOverflow) {
            minRecoilDamage =
                toDisplay(notation, defender.curHP() * mod, attacker.maxHP(), 100);
            maxRecoilDamage =
                toDisplay(notation, defender.curHP() * mod, attacker.maxHP(), 100);
        }
        else {
            minRecoilDamage = toDisplay(notation, Math.min(min, defender.curHP()) * mod, attacker.maxHP(), 100);
            maxRecoilDamage = toDisplay(notation, Math.min(max, defender.curHP()) * mod, attacker.maxHP(), 100);
        }
        if (!attacker.hasAbility('Rock Head')) {
            recoil = [minRecoilDamage, maxRecoilDamage];
            text = `${minRecoilDamage} - ${maxRecoilDamage}${notation} recoil damage`;
        }
    }
    else if (move.hasCrashDamage) {
        const genMultiplier = gen.num === 2 ? 12.5 : gen.num === 0 || gen.num >= 3 ? 50 : 1;
        let minRecoilDamage, maxRecoilDamage;
        if (damageOverflow && gen.num !== 2) {
            minRecoilDamage =
                toDisplay(notation, defender.curHP() * genMultiplier, attacker.maxHP(), 100);
            maxRecoilDamage =
                toDisplay(notation, defender.curHP() * genMultiplier, attacker.maxHP(), 100);
        }
        else {
            minRecoilDamage = toDisplay(notation, Math.min(min, defender.maxHP()) * genMultiplier, attacker.maxHP(), 100);
            maxRecoilDamage = toDisplay(notation, Math.min(max, defender.maxHP()) * genMultiplier, attacker.maxHP(), 100);
        }
        recoil = [minRecoilDamage, maxRecoilDamage];
        switch (gen.num) {
            case 1:
                recoil = toDisplay(notation, 1, attacker.maxHP());
                text = '1hp damage on miss';
                break;
            case 2:
            case 3:
            case 4:
                if (defender.hasType('Ghost')) {
                    if (gen.num === 4) {
                        const gen4CrashDamage = Math.floor(((defender.maxHP() * 0.5) / attacker.maxHP()) * 100);
                        recoil = notation === '%' ? gen4CrashDamage : Math.floor((gen4CrashDamage / 100) * 48);
                        text = `${gen4CrashDamage}% crash damage`;
                    }
                    else {
                        recoil = 0;
                        text = 'no crash damage on Ghost types';
                    }
                }
                else {
                    text = `${minRecoilDamage} - ${maxRecoilDamage}${notation} crash damage on miss`;
                }
                break;
            default:
                recoil = notation === '%' ? 24 : 50;
                text = '50% crash damage';
        }
    }
    else if (move.struggleRecoil) {
        recoil = notation === '%' ? 12 : 25;
        text = '25% struggle damage';
        if (gen.num === 4)
            text += ' (rounded down)';
    }
    else if (move.mindBlownRecoil) {
        recoil = notation === '%' ? 24 : 50;
        text = '50% recoil damage';
    }
    return { recoil, text };
}
function getKOChance(gen, attacker, defender, move, field, damageObj, err = true) {
    const [damage, approximate] = combine(damageObj);
    if (isNaN(damage[0])) {
        (0, util_1.error)(err, 'damage[0] must be a number.');
        return { chance: 0, n: 0, text: '' };
    }
    if (damage[damage.length - 1] === 0) {
        (0, util_1.error)(err, 'damage[damage.length - 1] === 0.');
        return { chance: 0, n: 0, text: '' };
    }
    if (move.timesUsed === undefined)
        move.timesUsed = 1;
    if (move.timesUsedWithMetronome === undefined)
        move.timesUsedWithMetronome = 1;
    if (damage[0] >= defender.maxHP() && move.timesUsed === 1 && move.timesUsedWithMetronome === 1) {
        return { chance: 1, n: 1, text: 'guaranteed OHKO' };
    }
    const hazards = getHazards(gen, defender, field.defenderSide);
    const eot = getEndOfTurn(gen, attacker, defender, move, field);
    const toxicCounter = defender.hasStatus('tox') && !defender.hasAbility('Magic Guard', 'Poison Heal')
        ? defender.toxicCounter : 0;
    const qualifier = approximate ? 'approx. ' : '';
    const hazardsText = hazards.texts.length > 0
        ? ' after ' + serializeText(hazards.texts)
        : '';
    const afterText = hazards.texts.length > 0 || eot.texts.length > 0
        ? ' after ' + serializeText(hazards.texts.concat(eot.texts))
        : '';
    const afterTextNoHazards = eot.texts.length > 0 ? ' after ' + serializeText(eot.texts) : '';
    function roundChance(chance) {
        return Math.max(Math.min(Math.round(chance * 1000), 999), 1) / 10;
    }
    function KOChance(chanceWithoutEot, chanceWithEot, n, multipleTurns = false) {
        const KOTurnText = n === 1 ? 'OHKO'
            : (multipleTurns ? `KO in ${n} turns` : `${n}HKO`);
        let text = qualifier;
        let chance = undefined;
        if (chanceWithoutEot === undefined || chanceWithEot === undefined) {
            text += `possible ${KOTurnText}`;
        }
        else if (chanceWithoutEot + chanceWithEot === 0) {
            chance = 0;
            text += 'not a KO';
        }
        else if (chanceWithoutEot === 1) {
            chance = chanceWithoutEot;
            text = 'guaranteed ';
            text += `OHKO${hazardsText}`;
        }
        else if (chanceWithoutEot > 0) {
            chance = chanceWithEot;
            if (chanceWithEot === 1) {
                text += `${roundChance(chanceWithoutEot)}% chance to ${KOTurnText}${hazardsText} ` +
                    `(guaranteed ${KOTurnText}${afterTextNoHazards})`;
            }
            else if (chanceWithEot > chanceWithoutEot) {
                text += `${roundChance(chanceWithoutEot)}% chance to ${KOTurnText}${hazardsText} ` +
                    `(${qualifier}${roundChance(chanceWithEot)}% chance to ` +
                    `${KOTurnText}${afterTextNoHazards})`;
            }
            else if (chanceWithoutEot > 0) {
                text += `${roundChance(chanceWithoutEot)}% chance to ${KOTurnText}${hazardsText}`;
            }
        }
        else if (chanceWithoutEot === 0) {
            chance = chanceWithEot;
            if (chanceWithEot === 1) {
                text = 'guaranteed ';
                text += `${KOTurnText}${afterText}`;
            }
            else if (chanceWithEot > 0) {
                text += `${roundChance(chanceWithEot)}% chance to ${KOTurnText}${afterText}`;
            }
        }
        return { chance, n, text };
    }
    if ((move.timesUsed === 1 && move.timesUsedWithMetronome === 1) || move.isZ) {
        const chance = computeKOChance(damage, defender.curHP() - hazards.damage, 0, 1, 1, defender.maxHP(), 0);
        const chanceWithEot = computeKOChance(damage, defender.curHP() - hazards.damage, eot.damage, 1, 1, defender.maxHP(), toxicCounter);
        if (chance + chanceWithEot > 0)
            return KOChance(chance, chanceWithEot, 1);
        for (let i = 2; i <= 4; i++) {
            const chance = computeKOChance(damage, defender.curHP() - hazards.damage, eot.damage, i, 1, defender.maxHP(), toxicCounter);
            if (chance > 0)
                return KOChance(0, chance, i);
        }
        for (let i = 5; i <= 9; i++) {
            if (predictTotal(damage[0], eot.damage, i, 1, toxicCounter, defender.maxHP()) >=
                defender.curHP() - hazards.damage) {
                return KOChance(0, 1, i);
            }
            else if (predictTotal(damage[damage.length - 1], eot.damage, i, 1, toxicCounter, defender.maxHP()) >=
                defender.curHP() - hazards.damage) {
                return KOChance(undefined, undefined, i);
            }
        }
    }
    else {
        const chance = computeKOChance(damage, defender.maxHP() - hazards.damage, eot.damage, move.hits || 1, move.timesUsed || 1, defender.maxHP(), toxicCounter);
        if (chance > 0)
            return KOChance(0, chance, move.timesUsed, chance === 1);
        if (predictTotal(damage[0], eot.damage, 1, move.timesUsed, toxicCounter, defender.maxHP()) >=
            defender.curHP() - hazards.damage) {
            return KOChance(0, 1, move.timesUsed, true);
        }
        else if (predictTotal(damage[damage.length - 1], eot.damage, 1, move.timesUsed, toxicCounter, defender.maxHP()) >=
            defender.curHP() - hazards.damage) {
            return KOChance(undefined, undefined, move.timesUsed, true);
        }
        return KOChance(0, 0, move.timesUsed);
    }
    return { chance: 0, n: 0, text: '' };
}
function combine(damage) {
    if (typeof damage === 'number')
        return [[damage], false];
    if (damage.length >= 16 && typeof damage[0] === 'number') {
        return [damage, false];
    }
    if (typeof damage[0] === 'number' && typeof damage[1] === 'number') {
        return [[damage[0] + damage[1]], false];
    }
    function reduce(dist, scaleValue) {
        const new_length = dist.length / scaleValue;
        const reduced = [];
        reduced[0] = dist[0];
        reduced[new_length - 1] = dist[dist.length - 1];
        for (let i = 1; i < new_length - 1; i++) {
            reduced[i] = dist[Math.round(i * scaleValue + scaleValue / 2)];
        }
        return reduced;
    }
    function combineTwo(dist1, dist2) {
        const combined = dist1.flatMap(val1 => dist2.map(val2 => val1 + val2)).sort((a, b) => a - b);
        return combined;
    }
    function combineDistributions(dists) {
        let combined = [0];
        const numRolls = dists[0].length;
        const numAccuracy = (numRolls === 16 && dists.length === 3) ? 3 : 2;
        let approximate = false;
        for (let i = 0; i < dists.length; i++) {
            const distribution = dists[i];
            combined = combineTwo(combined, distribution);
            if (i >= numAccuracy) {
                combined = reduce(combined, distribution.length);
                approximate = true;
            }
        }
        return [combined, approximate];
    }
    const d = damage;
    return combineDistributions(d);
}
const TRAPPING = [
    'Bind', 'Clamp', 'Fire Spin', 'Infestation', 'Magma Storm', 'Sand Tomb',
    'Thunder Cage', 'Whirlpool', 'Wrap', 'G-Max Sandblast', 'G-Max Centiferno',
];
function getHazards(gen, defender, defenderSide) {
    let damage = 0;
    const texts = [];
    if (defender.hasItem('Heavy-Duty Boots')) {
        return { damage, texts };
    }
    if (defenderSide.isSR && !defender.hasAbility('Magic Guard', 'Mountaineer')) {
        const rockType = gen.types.get('rock');
        const effectiveness = defender.teraType && defender.teraType !== 'Stellar'
            ? rockType.effectiveness[defender.teraType]
            : rockType.effectiveness[defender.types[0]] *
                (defender.types[1] ? rockType.effectiveness[defender.types[1]] : 1);
        damage += Math.max(Math.floor((effectiveness * defender.maxHP()) / 8), 1);
        texts.push('Stealth Rock');
    }
    if (defenderSide.steelsurge && !defender.hasAbility('Magic Guard', 'Mountaineer')) {
        const steelType = gen.types.get('steel');
        const effectiveness = defender.teraType && defender.teraType !== 'Stellar'
            ? steelType.effectiveness[defender.teraType]
            : steelType.effectiveness[defender.types[0]] *
                (defender.types[1] ? steelType.effectiveness[defender.types[1]] : 1);
        damage += Math.max(Math.floor((effectiveness * defender.maxHP()) / 8), 1);
        texts.push('Steelsurge');
    }
    if (!defender.hasType('Flying') &&
        !defender.hasAbility('Magic Guard', 'Levitate', 'Eelevate') &&
        !defender.hasItem('Air Balloon')) {
        if (defenderSide.spikes === 1) {
            damage += Math.floor(defender.maxHP() / 8);
            if (gen.num === 2) {
                texts.push('Spikes');
            }
            else {
                texts.push('1 layer of Spikes');
            }
        }
        else if (defenderSide.spikes === 2) {
            damage += Math.floor(defender.maxHP() / 6);
            texts.push('2 layers of Spikes');
        }
        else if (defenderSide.spikes === 3) {
            damage += Math.floor(defender.maxHP() / 4);
            texts.push('3 layers of Spikes');
        }
    }
    if (isNaN(damage)) {
        damage = 0;
    }
    return { damage, texts };
}
function getEndOfTurn(gen, attacker, defender, move, field) {
    let damage = 0;
    const texts = [];
    const loseItem = move.named('Knock Off') && !defender.hasAbility('Sticky Hold');
    const healBlock = move.named('Psychic Noise') &&
        !(attacker.hasAbility('Sheer Force') ||
            defender.hasItem('Covert Cloak') ||
            defender.hasAbility('Shield Dust', 'Aroma Veil'));
    if (field.hasWeather('Sun', 'Harsh Sunshine')) {
        if (defender.hasAbility('Dry Skin', 'Solar Power')) {
            damage -= Math.floor(defender.maxHP() / 8);
            texts.push(defender.ability + ' damage');
        }
    }
    else if (field.hasWeather('Rain', 'Heavy Rain') && !healBlock) {
        if (defender.hasAbility('Dry Skin')) {
            damage += Math.floor(defender.maxHP() / 8);
            texts.push('Dry Skin recovery');
        }
        else if (defender.hasAbility('Rain Dish')) {
            damage += Math.floor(defender.maxHP() / 16);
            texts.push('Rain Dish recovery');
        }
    }
    else if (field.hasWeather('Sand')) {
        if (!defender.hasType('Rock', 'Ground', 'Steel') &&
            !defender.hasAbility('Magic Guard', 'Overcoat', 'Sand Force', 'Sand Rush', 'Sand Veil') &&
            !defender.hasItem('Safety Goggles')) {
            damage -= Math.floor(defender.maxHP() / (gen.num === 2 ? 8 : 16));
            texts.push('sandstorm damage');
        }
    }
    else if (field.hasWeather('Hail', 'Snow')) {
        if (defender.hasAbility('Ice Body') && !healBlock) {
            damage += Math.floor(defender.maxHP() / 16);
            texts.push('Ice Body recovery');
        }
        else if (!defender.hasType('Ice') &&
            !defender.hasAbility('Magic Guard', 'Overcoat', 'Snow Cloak') &&
            !defender.hasItem('Safety Goggles') &&
            field.hasWeather('Hail')) {
            damage -= Math.floor(defender.maxHP() / 16);
            texts.push('hail damage');
        }
    }
    if (defender.hasItem('Leftovers') && !loseItem && !healBlock) {
        damage += Math.floor(defender.maxHP() / 16);
        texts.push('Leftovers recovery');
    }
    else if (defender.hasItem('Black Sludge') && !loseItem) {
        if (defender.hasType('Poison')) {
            if (!healBlock) {
                damage += Math.floor(defender.maxHP() / 16);
                texts.push('Black Sludge recovery');
            }
        }
        else if (!defender.hasAbility('Magic Guard', 'Klutz')) {
            damage -= Math.floor(defender.maxHP() / 8);
            texts.push('Black Sludge damage');
        }
    }
    else if (defender.hasItem('Sticky Barb') && !loseItem &&
        !defender.hasAbility('Magic Guard', 'Klutz')) {
        damage -= Math.floor(defender.maxHP() / 8);
        texts.push('Sticky Barb damage');
    }
    if (field.defenderSide.isSeeded) {
        if (!defender.hasAbility('Magic Guard')) {
            damage -= Math.floor(defender.maxHP() / (gen.num === 0 || gen.num >= 2 ? 8 : 16));
            texts.push('Leech Seed damage');
        }
    }
    if (field.defenderSide.isNightmared) {
        if (!defender.hasAbility('Magic Guard')) {
            damage -= Math.floor(defender.maxHP() / 4);
            texts.push('Nightmare damage');
        }
    }
    if (field.attackerSide.isSeeded && !attacker.hasAbility('Magic Guard')) {
        let recovery = Math.floor(attacker.maxHP() / (gen.num === 0 || gen.num >= 2 ? 8 : 16));
        if (defender.hasItem('Big Root'))
            recovery = Math.trunc(recovery * 5324 / 4096);
        if (attacker.hasAbility('Liquid Ooze')) {
            damage -= recovery;
            texts.push('Liquid Ooze damage');
        }
        else if (!healBlock) {
            damage += recovery;
            texts.push('Leech Seed recovery');
        }
    }
    if (field.hasTerrain('Grassy')) {
        if ((0, util_2.isGrounded)(defender, field) && !healBlock) {
            damage += Math.floor(defender.maxHP() / 16);
            texts.push('Grassy Terrain recovery');
        }
    }
    if (defender.hasStatus('psn')) {
        if (defender.hasAbility('Poison Heal')) {
            if (!healBlock) {
                damage += Math.floor(defender.maxHP() / 8);
                texts.push('Poison Heal');
            }
        }
        else if (!defender.hasAbility('Magic Guard')) {
            damage -= Math.floor(defender.maxHP() / (gen.num === 1 ? 16 : 8));
            texts.push('poison damage');
        }
    }
    else if (defender.hasStatus('tox')) {
        if (defender.hasAbility('Poison Heal')) {
            if (!healBlock) {
                damage += Math.floor(defender.maxHP() / 8);
                texts.push('Poison Heal');
            }
        }
        else if (!defender.hasAbility('Magic Guard')) {
            texts.push('toxic damage');
        }
    }
    else if (defender.hasStatus('brn')) {
        if (defender.hasAbility('Heatproof')) {
            damage -= Math.floor(defender.maxHP() / (gen.num === 0 || gen.num > 6 ? 32 : 16));
            texts.push('reduced burn damage');
        }
        else if (!defender.hasAbility('Magic Guard')) {
            damage -= Math.floor(defender.maxHP() / (gen.num < 2 || gen.num > 6 ? 16 : 8));
            texts.push('burn damage');
        }
    }
    else if ((defender.hasStatus('slp') || defender.hasAbility('Comatose')) &&
        attacker.hasAbility('Bad Dreams') &&
        !defender.hasAbility('Magic Guard')) {
        damage -= Math.floor(defender.maxHP() / 8);
        texts.push('Bad Dreams');
    }
    if (!defender.hasAbility('Magic Guard') && TRAPPING.includes(move.name) &&
        (gen.num === 0 || gen.num > 1)) {
        if (attacker.hasItem('Binding Band')) {
            damage -= gen.num === 0 || gen.num > 5
                ? Math.floor(defender.maxHP() / 6) : Math.floor(defender.maxHP() / 8);
            texts.push('trapping damage');
        }
        else {
            damage -= gen.num === 0 || gen.num > 5
                ? Math.floor(defender.maxHP() / 8) : Math.floor(defender.maxHP() / 16);
            texts.push('trapping damage');
        }
    }
    if (field.defenderSide.isSaltCured && !defender.hasAbility('Magic Guard')) {
        const isWaterOrSteel = defender.hasType('Water', 'Steel');
        const divisor = gen.num === 0 ? isWaterOrSteel ? 8 : 16 : isWaterOrSteel ? 4 : 8;
        damage -= Math.floor(defender.maxHP() / divisor);
        texts.push('Salt Cure');
    }
    if (!defender.hasType('Fire') && !defender.hasAbility('Magic Guard') &&
        (move.named('Fire Pledge (Grass Pledge Boosted)', 'Grass Pledge (Fire Pledge Boosted)'))) {
        damage -= Math.floor(defender.maxHP() / 8);
        texts.push('Sea of Fire damage');
    }
    if (!defender.hasAbility('Magic Guard') && !defender.hasType('Grass') &&
        (field.defenderSide.vinelash || move.named('G-Max Vine Lash'))) {
        damage -= Math.floor(defender.maxHP() / 6);
        texts.push('Vine Lash damage');
    }
    if (!defender.hasAbility('Magic Guard') && !defender.hasType('Fire') &&
        (field.defenderSide.wildfire || move.named('G-Max Wildfire'))) {
        damage -= Math.floor(defender.maxHP() / 6);
        texts.push('Wildfire damage');
    }
    if (!defender.hasAbility('Magic Guard') && !defender.hasType('Water') &&
        (field.defenderSide.cannonade || move.named('G-Max Cannonade'))) {
        damage -= Math.floor(defender.maxHP() / 6);
        texts.push('Cannonade damage');
    }
    if (!defender.hasAbility('Magic Guard') && !defender.hasType('Rock') &&
        (field.defenderSide.volcalith || move.named('G-Max Volcalith'))) {
        damage -= Math.floor(defender.maxHP() / 6);
        texts.push('Volcalith damage');
    }
    return { damage, texts };
}
function computeKOChance(damage, hp, eot, hits, timesUsed, maxHP, toxicCounter) {
    let toxicDamage = 0;
    if (toxicCounter > 0) {
        toxicDamage = Math.floor((toxicCounter * maxHP) / 16);
        toxicCounter++;
    }
    const n = damage.length;
    if (hits === 1) {
        if (eot - toxicDamage > 0) {
            eot = 0;
            toxicDamage = 0;
        }
        for (let i = 0; i < n; i++) {
            if (damage[n - 1] - eot + toxicDamage < hp)
                return 0;
            if (damage[i] - eot + toxicDamage >= hp) {
                return (n - i) / n;
            }
        }
    }
    let sum = 0;
    let lastc = 0;
    for (let i = 0; i < n; i++) {
        let c;
        if (i === 0 || damage[i] !== damage[i - 1]) {
            c = computeKOChance(damage, hp - damage[i] + eot - toxicDamage, eot, hits - 1, timesUsed, maxHP, toxicCounter);
        }
        else {
            c = lastc;
        }
        if (c === 1) {
            sum += n - i;
            break;
        }
        else {
            sum += c;
        }
        lastc = c;
    }
    return sum / n;
}
function predictTotal(damage, eot, hits, timesUsed, toxicCounter, maxHP) {
    let toxicDamage = 0;
    let lastTurnEot = eot;
    if (toxicCounter > 0) {
        for (let i = 0; i < hits - 1; i++) {
            toxicDamage += Math.floor(((toxicCounter + i) * maxHP) / 16);
        }
        lastTurnEot -= Math.floor(((toxicCounter + (hits - 1)) * maxHP) / 16);
    }
    let total = 0;
    if (hits > 1 && timesUsed === 1) {
        total = damage * hits - eot * (hits - 1) + toxicDamage;
    }
    else {
        total = damage - eot * (hits - 1) + toxicDamage;
    }
    if (lastTurnEot < 0)
        total -= lastTurnEot;
    return total;
}
function squashMultihit(gen, d, hits, err = true) {
    if (d.length === 1) {
        return [d[0] * hits];
    }
    else if (gen.num === 1) {
        const r = [];
        for (let i = 0; i < d.length; i++) {
            r[i] = d[i] * hits;
        }
        return r;
    }
    else if (d.length === 16) {
        switch (hits) {
            case 2:
                return [
                    2 * d[0], d[2] + d[3], d[4] + d[4], d[4] + d[5], d[5] + d[6], d[6] + d[6],
                    d[6] + d[7], d[7] + d[7], d[8] + d[8], d[8] + d[9], d[9] + d[9], d[9] + d[10],
                    d[10] + d[11], d[11] + d[11], d[12] + d[13], 2 * d[15],
                ];
            case 3:
                return [
                    3 * d[0], d[3] + d[3] + d[4], d[4] + d[4] + d[5], d[5] + d[5] + d[6],
                    d[5] + d[6] + d[6], d[6] + d[6] + d[7], d[6] + d[7] + d[7], d[7] + d[7] + d[8],
                    d[7] + d[8] + d[8], d[8] + d[8] + d[9], d[8] + d[9] + d[9], d[9] + d[9] + d[10],
                    d[9] + d[10] + d[10], d[10] + d[11] + d[11], d[11] + d[12] + d[12], 3 * d[15],
                ];
            case 4:
                return [
                    4 * d[0], 4 * d[4], d[4] + d[5] + d[5] + d[5], d[5] + d[5] + d[6] + d[6],
                    4 * d[6], d[6] + d[6] + d[7] + d[7], 4 * d[7], d[7] + d[7] + d[7] + d[8],
                    d[7] + d[8] + d[8] + d[8], 4 * d[8], d[8] + d[8] + d[9] + d[9], 4 * d[9],
                    d[9] + d[9] + d[10] + d[10], d[10] + d[10] + d[10] + d[11], 4 * d[11], 4 * d[15],
                ];
            case 5:
                return [
                    5 * d[0], d[4] + d[4] + d[4] + d[5] + d[5], d[5] + d[5] + d[5] + d[5] + d[6],
                    d[5] + d[6] + d[6] + d[6] + d[6], d[6] + d[6] + d[6] + d[6] + d[7],
                    d[6] + d[6] + d[7] + d[7] + d[7], 5 * d[7], d[7] + d[7] + d[7] + d[8] + d[8],
                    d[7] + d[7] + d[8] + d[8] + d[8], 5 * d[8], d[8] + d[8] + d[8] + d[9] + d[9],
                    d[8] + d[9] + d[9] + d[9] + d[9], d[9] + d[9] + d[9] + d[9] + d[10],
                    d[9] + d[10] + d[10] + d[10] + d[10], d[10] + d[10] + d[11] + d[11] + d[11], 5 * d[15],
                ];
            case 10:
                return [
                    10 * d[0], 10 * d[4], 3 * d[4] + 7 * d[5], 5 * d[5] + 5 * d[6], 10 * d[6],
                    5 * d[6] + 5 * d[7], 10 * d[7], 7 * d[7] + 3 * d[8], 3 * d[7] + 7 * d[8], 10 * d[8],
                    5 * d[8] + 5 * d[9], 4 * d[9], 5 * d[9] + 5 * d[10], 7 * d[10] + 3 * d[11], 10 * d[11],
                    10 * d[15],
                ];
            default:
                (0, util_1.error)(err, `Unexpected # of hits: ${hits}`);
                return d;
        }
    }
    else if (d.length === 39) {
        switch (hits) {
            case 2:
                return [
                    2 * d[0], 2 * d[7], 2 * d[10], 2 * d[12], 2 * d[14], d[15] + d[16],
                    2 * d[17], d[18] + d[19], d[19] + d[20], 2 * d[21], d[22] + d[23],
                    2 * d[24], 2 * d[26], 2 * d[28], 2 * d[31], 2 * d[38],
                ];
            case 3:
                return [
                    3 * d[0], 3 * d[9], 3 * d[12], 3 * d[13], 3 * d[15], 3 * d[16],
                    3 * d[17], 3 * d[18], 3 * d[20], 3 * d[21], 3 * d[22], 3 * d[23],
                    3 * d[25], 3 * d[26], 3 * d[29], 3 * d[38],
                ];
            case 4:
                return [
                    4 * d[0], 2 * d[10] + 2 * d[11], 4 * d[13], 4 * d[14], 2 * d[15] + 2 * d[16],
                    2 * d[16] + 2 * d[17], 2 * d[17] + 2 * d[18], 2 * d[18] + 2 * d[19],
                    2 * d[19] + 2 * d[20], 2 * d[20] + 2 * d[21], 2 * d[21] + 2 * d[22],
                    2 * d[22] + 2 * d[23], 4 * d[24], 4 * d[25], 2 * d[27] + 2 * d[28], 4 * d[38],
                ];
            case 5:
                return [
                    5 * d[0], 5 * d[11], 5 * d[13], 5 * d[15], 5 * d[16], 5 * d[17],
                    5 * d[18], 5 * d[19], 5 * d[19], 5 * d[20], 5 * d[21], 5 * d[22],
                    5 * d[23], 5 * d[25], 5 * d[27], 5 * d[38],
                ];
            case 10:
                return [
                    10 * d[0], 10 * d[11], 10 * d[13], 10 * d[15], 10 * d[16], 10 * d[17],
                    10 * d[18], 10 * d[19], 10 * d[19], 10 * d[20], 10 * d[21], 10 * d[22],
                    10 * d[23], 10 * d[25], 10 * d[27], 10 * d[38],
                ];
            default:
                (0, util_1.error)(err, `Unexpected # of hits: ${hits}`);
                return d;
        }
    }
    else if (d.length === 256) {
        if (hits > 1) {
            (0, util_1.error)(err, `Unexpected # of hits for Parental Bond: ${hits}`);
        }
        const r = [];
        for (let i = 0; i < 16; i++) {
            let val = 0;
            for (let j = 0; j < 16; j++) {
                val += d[i + j];
            }
            r[i] = Math.round(val / 16);
        }
        return r;
    }
    else {
        (0, util_1.error)(err, `Unexpected # of possible damage values: ${d.length}`);
        return d;
    }
}
function buildDescription(description, attacker, defender) {
    const [attackerLevel, defenderLevel] = getDescriptionLevels(attacker, defender);
    let output = '';
    if (description.attackBoost) {
        if (description.attackBoost > 0) {
            output += '+';
        }
        output += description.attackBoost + ' ';
    }
    output = appendIfSet(output, attackerLevel);
    output = appendIfSet(output, description.attackEVs);
    output = appendIfSet(output, description.attackerItem);
    output = appendIfSet(output, description.attackerAbility);
    output = appendIfSet(output, description.rivalry);
    if (description.isBurned) {
        output += 'burned ';
    }
    if (description.alliesFainted) {
        output += Math.min(5, description.alliesFainted) +
            ` ${description.alliesFainted === 1 ? 'ally' : 'allies'} fainted `;
    }
    if (description.attackerTera) {
        output += `Tera ${description.attackerTera} `;
    }
    if (description.isStellarFirstUse) {
        output += '(First Use) ';
    }
    if (description.isBeadsOfRuin) {
        output += 'Beads of Ruin ';
    }
    if (description.isSwordOfRuin) {
        output += 'Sword of Ruin ';
    }
    output += description.attackerName + ' ';
    if (description.isHelpingHand) {
        output += 'Helping Hand ';
    }
    if (description.isFlowerGiftAttacker) {
        output += 'with an ally\'s Flower Gift ';
    }
    if (description.isPowerTrickAttacker) {
        output += 'with Power Trick ';
    }
    if (description.isSteelySpiritAttacker) {
        output += 'with an ally\'s Steely Spirit ';
    }
    if (description.isBattery) {
        output += 'Battery boosted ';
    }
    if (description.isPowerSpot) {
        output += 'Power Spot boosted ';
    }
    if (description.isSwitching) {
        output += 'switching boosted ';
    }
    if (description.isCharge) {
        output += 'Charged ';
    }
    if (description.isFireBoost) {
        output += 'Flash Fire boosted ';
    }
    output += description.moveName + ' ';
    if (description.moveBP && description.moveType) {
        output += '(' + description.moveBP + ' BP ' + description.moveType + ') ';
    }
    else if (description.moveBP) {
        output += '(' + description.moveBP + ' BP) ';
    }
    else if (description.moveType) {
        output += '(' + description.moveType + ') ';
    }
    if (description.hits) {
        output += '(' + description.hits + ' hits) ';
    }
    output = appendIfSet(output, description.moveTurns);
    output += 'vs. ';
    if (description.defenseBoost) {
        if (description.defenseBoost > 0) {
            output += '+';
        }
        output += description.defenseBoost + ' ';
    }
    output = appendIfSet(output, defenderLevel);
    output = appendIfSet(output, description.HPEVs);
    if (description.defenseEVs) {
        output += '/ ' + description.defenseEVs + ' ';
    }
    output = appendIfSet(output, description.defenderItem);
    output = appendIfSet(output, description.defenderAbility);
    if (description.isTabletsOfRuin) {
        output += 'Tablets of Ruin ';
    }
    if (description.isVesselOfRuin) {
        output += 'Vessel of Ruin ';
    }
    if (description.isProtected) {
        output += 'protected ';
    }
    if (description.isDefenderDynamaxed === 'gmax') {
        output += 'Gigantamax ';
    }
    else if (description.isDefenderDynamaxed) {
        output += 'Dynamax ';
    }
    if (description.defenderTera) {
        output += `Tera ${description.defenderTera} `;
    }
    output += description.defenderName;
    if (description.weather && description.terrain) {
        output += ' in ' + description.weather + ' and ' + description.terrain + ' Terrain';
    }
    else if (description.weather) {
        output += ' in ' + description.weather;
    }
    else if (description.terrain) {
        output += ' in ' + description.terrain + ' Terrain';
    }
    if (description.isReflect) {
        output += ' through Reflect';
    }
    else if (description.isLightScreen) {
        output += ' through Light Screen';
    }
    if (description.isFlowerGiftDefender) {
        output += ' with an ally\'s Flower Gift';
    }
    if (description.isPowerTrickDefender) {
        output += ' with Power Trick';
    }
    if (description.isFriendGuard) {
        output += ' with an ally\'s Friend Guard';
    }
    if (description.isAuroraVeil) {
        output += ' with an ally\'s Aurora Veil';
    }
    if (description.isCritical) {
        output += ' on a critical hit';
    }
    if (description.isWonderRoom) {
        output += ' in Wonder Room';
    }
    return output;
}
function getDescriptionLevels(attacker, defender) {
    if (attacker.level !== defender.level) {
        return [
            attacker.level === 100 ? '' : `Lvl ${attacker.level}`,
            defender.level === 100 ? '' : `Lvl ${defender.level}`,
        ];
    }
    const elide = [100, 50, 5].includes(attacker.level);
    const level = elide ? '' : `Lvl ${attacker.level}`;
    return [level, level];
}
function serializeText(arr) {
    if (arr.length === 0) {
        return '';
    }
    else if (arr.length === 1) {
        return arr[0];
    }
    else if (arr.length === 2) {
        return arr[0] + ' and ' + arr[1];
    }
    else {
        let text = '';
        for (let i = 0; i < arr.length - 1; i++) {
            text += arr[i] + ', ';
        }
        return text + 'and ' + arr[arr.length - 1];
    }
}
function appendIfSet(str, toAppend) {
    return toAppend ? `${str}${toAppend} ` : str;
}
function toDisplay(notation, a, b, f = 1) {
    return notation === '%' ? Math.floor((a * (1000 / f)) / b) / 10 : Math.floor((a * (48 / f)) / b);
}
//# sourceMappingURL=desc.js.map
};
modules["champions-moves"]=function(require,module,exports){
window.CHAMPIONS_MOVES = {"(No Move)":{"bp":0,"category":"Status","type":"Normal"},"Amnesia":{"bp":0,"category":"Status","type":"Psychic"},"Bind":{"bp":15,"type":"Normal","makesContact":true,"category":"Physical","zp":100,"maxPower":90},"Bite":{"bp":60,"type":"Dark","makesContact":true,"isBite":true,"category":"Physical","secondaries":true,"zp":120,"maxPower":110},"Blizzard":{"bp":110,"type":"Ice","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":185,"maxPower":140,"isWind":true},"Conversion":{"bp":0,"category":"Status","type":"Normal"},"Counter":{"bp":0,"type":"Fighting","makesContact":true,"category":"Physical","zp":100,"maxPower":75},"Crabhammer":{"bp":100,"type":"Water","makesContact":true,"category":"Physical","zp":180,"maxPower":130},"Dig":{"bp":80,"type":"Ground","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Disable":{"bp":0,"category":"Status","type":"Normal"},"Double-Edge":{"bp":120,"type":"Normal","recoil":[33,100],"makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Earthquake":{"bp":100,"type":"Ground","target":"allAdjacent","category":"Physical","zp":180,"maxPower":130},"Explosion":{"bp":250,"type":"Normal","target":"allAdjacent","category":"Physical","zp":200,"maxPower":150},"Fire Blast":{"bp":110,"type":"Fire","category":"Special","secondaries":true,"zp":185,"maxPower":140},"Fire Spin":{"bp":35,"type":"Fire","category":"Special","zp":100,"maxPower":90},"Fissure":{"bp":0,"type":"Ground","category":"Physical","zp":180,"maxPower":130},"Fly":{"bp":90,"type":"Flying","makesContact":true,"category":"Physical","zp":175,"maxPower":130},"Focus Energy":{"bp":0,"category":"Status","type":"Normal"},"Glare":{"bp":0,"category":"Status","type":"Normal"},"Growth":{"bp":0,"category":"Status","type":"Normal"},"Guillotine":{"bp":0,"type":"Normal","makesContact":true,"category":"Physical","zp":180,"maxPower":130},"Haze":{"bp":0,"category":"Status","type":"Ice"},"High Jump Kick":{"bp":130,"type":"Fighting","hasCrashDamage":true,"makesContact":true,"category":"Physical","zp":195,"maxPower":95},"Horn Drill":{"bp":0,"type":"Normal","makesContact":true,"category":"Physical","zp":180,"maxPower":130},"Hyper Beam":{"bp":150,"type":"Normal","category":"Special","zp":200,"maxPower":150},"Leech Seed":{"bp":0,"category":"Status","type":"Grass"},"Light Screen":{"bp":0,"category":"Status","type":"Psychic"},"Minimize":{"bp":0,"category":"Status","type":"Normal"},"Night Shade":{"bp":0,"type":"Ghost","category":"Special","zp":100,"maxPower":100},"Petal Dance":{"bp":120,"type":"Grass","makesContact":true,"category":"Special","zp":190,"maxPower":140},"Pin Missile":{"bp":25,"type":"Bug","multihit":[2,5],"category":"Physical","zp":140,"maxPower":130},"Psychic":{"bp":90,"type":"Psychic","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Recover":{"bp":0,"category":"Status","type":"Normal"},"Reflect":{"bp":0,"category":"Status","type":"Psychic"},"Rest":{"bp":0,"category":"Status","type":"Psychic"},"Roar":{"bp":0,"category":"Status","type":"Normal","isSound":true},"Rock Slide":{"bp":75,"type":"Rock","target":"allAdjacentFoes","category":"Physical","secondaries":true,"zp":140,"maxPower":130},"Seismic Toss":{"bp":0,"type":"Fighting","makesContact":true,"category":"Physical","zp":100,"maxPower":75},"Self-Destruct":{"bp":200,"type":"Normal","target":"allAdjacent","category":"Physical","zp":200,"maxPower":150},"Slash":{"bp":80,"type":"Normal","makesContact":true,"category":"Physical","zp":140,"maxPower":120,"isSlicing":true},"Solar Beam":{"bp":120,"type":"Grass","category":"Special","zp":190,"maxPower":140},"Struggle":{"bp":50,"type":"Normal","recoil":[1,4],"makesContact":true,"category":"Physical","struggleRecoil":true},"Stun Spore":{"bp":0,"category":"Status","type":"Grass"},"Substitute":{"bp":0,"category":"Status","type":"Normal"},"Super Fang":{"bp":0,"type":"Normal","makesContact":true,"category":"Physical","zp":100,"maxPower":100},"Thrash":{"bp":120,"type":"Normal","makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Thunder":{"bp":110,"type":"Electric","category":"Special","secondaries":true,"zp":185,"maxPower":140},"Thunder Wave":{"bp":0,"category":"Status","type":"Electric"},"Transform":{"bp":0,"category":"Status","type":"Normal"},"Tri Attack":{"bp":80,"type":"Normal","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Whirlwind":{"bp":0,"category":"Status","type":"Normal","isWind":true},"Wrap":{"bp":15,"type":"Normal","makesContact":true,"category":"Physical","zp":100,"maxPower":90},"Low Kick":{"bp":0,"type":"Fighting","makesContact":true,"category":"Physical","zp":160,"maxPower":100},"Poison Powder":{"bp":0,"category":"Status","type":"Poison"},"Sky Attack":{"bp":140,"type":"Flying","category":"Physical","secondaries":true,"zp":200,"maxPower":140},"String Shot":{"bp":0,"category":"Status","type":"Bug","target":"allAdjacentFoes"},"Surf":{"bp":90,"type":"Water","target":"allAdjacent","category":"Special","zp":175,"maxPower":130},"Toxic":{"bp":0,"category":"Status","type":"Poison"},"Hypnosis":{"bp":0,"category":"Status","type":"Psychic"},"Leech Life":{"bp":80,"type":"Bug","drain":[1,2],"makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Waterfall":{"bp":80,"type":"Water","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Acid Armor":{"bp":0,"category":"Status","type":"Poison"},"Body Slam":{"bp":85,"type":"Normal","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Flamethrower":{"bp":90,"type":"Fire","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Hydro Pump":{"bp":110,"type":"Water","category":"Special","zp":185,"maxPower":140},"Ice Beam":{"bp":90,"type":"Ice","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Screech":{"bp":0,"category":"Status","type":"Normal","isSound":true},"Sing":{"bp":0,"category":"Status","type":"Normal","isSound":true},"Sleep Powder":{"bp":0,"category":"Status","type":"Grass"},"Swords Dance":{"bp":0,"category":"Status","type":"Normal"},"Thunderbolt":{"bp":90,"type":"Electric","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Agility":{"bp":0,"category":"Status","type":"Psychic"},"Confuse Ray":{"bp":0,"category":"Status","type":"Ghost"},"Double Team":{"bp":0,"category":"Status","type":"Normal"},"Drill Peck":{"bp":80,"type":"Flying","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Fire Punch":{"bp":75,"type":"Fire","makesContact":true,"isPunch":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":130},"Ice Punch":{"bp":75,"type":"Ice","makesContact":true,"isPunch":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":130},"Mega Kick":{"bp":120,"type":"Normal","makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Paleo Wave":{"bp":85,"type":"Rock","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Polar Flare":{"bp":75,"type":"Fire","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":140,"maxPower":130},"Quick Attack":{"bp":40,"type":"Normal","priority":1,"makesContact":true,"category":"Physical","zp":100,"maxPower":90},"Shadow Strike":{"bp":80,"type":"Ghost","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Thunder Punch":{"bp":75,"type":"Electric","makesContact":true,"isPunch":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":130},"Attract":{"bp":0,"category":"Status","type":"Normal"},"Beat Up":{"bp":0,"type":"Dark","category":"Physical","zp":100,"maxPower":100},"Belly Drum":{"bp":0,"category":"Status","type":"Normal"},"Conversion 2":{"bp":0,"category":"Status","type":"Normal"},"Cross Chop":{"bp":100,"type":"Fighting","makesContact":true,"category":"Physical","zp":180,"maxPower":90},"Curse":{"bp":0,"category":"Status","type":"Ghost"},"Destiny Bond":{"bp":0,"category":"Status","type":"Ghost"},"Detect":{"bp":0,"category":"Status","type":"Fighting","priority":4},"Encore":{"bp":0,"category":"Status","type":"Normal"},"Endure":{"bp":0,"category":"Status","type":"Normal","priority":4},"Flail":{"bp":0,"type":"Normal","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Future Sight":{"bp":120,"type":"Psychic","category":"Special","zp":190,"maxPower":140},"Heal Bell":{"bp":0,"category":"Status","type":"Normal","isSound":true},"Icy Wind":{"bp":55,"type":"Ice","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":100,"maxPower":110,"isWind":true},"Lock-On":{"bp":0,"category":"Status","type":"Normal"},"Mirror Coat":{"bp":0,"type":"Psychic","category":"Special","zp":100,"maxPower":100},"Moonlight":{"bp":0,"category":"Status","type":"Fairy"},"Morning Sun":{"bp":0,"category":"Status","type":"Normal"},"Outrage":{"bp":120,"type":"Dragon","makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Protect":{"bp":0,"category":"Status","type":"Normal","priority":4},"Psych Up":{"bp":0,"category":"Status","type":"Normal"},"Rain Dance":{"bp":0,"category":"Status","type":"Water"},"Reversal":{"bp":0,"type":"Fighting","makesContact":true,"category":"Physical","zp":160,"maxPower":100},"Safeguard":{"bp":0,"category":"Status","type":"Normal"},"Sandstorm":{"bp":0,"category":"Status","type":"Rock","isWind":true},"Sleep Talk":{"bp":0,"category":"Status","type":"Normal"},"Spikes":{"bp":0,"category":"Status","type":"Ground"},"Spite":{"bp":0,"category":"Status","type":"Ghost"},"Sunny Day":{"bp":0,"category":"Status","type":"Fire"},"Swagger":{"bp":0,"category":"Status","type":"Normal"},"Sweet Scent":{"bp":0,"category":"Status","type":"Normal","target":"allAdjacentFoes"},"Synthesis":{"bp":0,"category":"Status","type":"Grass"},"Thief":{"bp":60,"type":"Dark","makesContact":true,"category":"Physical","zp":120,"maxPower":110},"Ancient Power":{"bp":60,"type":"Rock","makesContact":false,"category":"Special","secondaries":true,"zp":120,"maxPower":110},"Bone Rush":{"bp":30,"type":"Ground","multihit":[2,5],"category":"Physical","zp":140,"maxPower":130},"Crunch":{"bp":80,"type":"Dark","makesContact":true,"isBite":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Giga Drain":{"bp":75,"type":"Grass","drain":[1,2],"category":"Special","zp":140,"maxPower":130},"Mean Look":{"bp":0,"category":"Status","type":"Normal"},"Rapid Spin":{"bp":50,"type":"Normal","makesContact":true,"category":"Physical","zp":100,"secondaries":true,"maxPower":100},"Whirlpool":{"bp":35,"type":"Water","category":"Special","zp":100,"maxPower":90},"Zap Cannon":{"bp":120,"type":"Electric","category":"Special","secondaries":true,"isBullet":true,"zp":190,"maxPower":140},"Cotton Spore":{"bp":0,"category":"Status","type":"Grass","target":"allAdjacentFoes"},"Extreme Speed":{"bp":80,"type":"Normal","priority":2,"makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Milk Drink":{"bp":0,"category":"Status","type":"Normal"},"Scary Face":{"bp":0,"category":"Status","type":"Normal"},"Charm":{"bp":0,"category":"Status","type":"Fairy"},"Perish Song":{"bp":0,"category":"Status","type":"Normal","isSound":true},"Snore":{"bp":50,"type":"Normal","isSound":true,"category":"Special","secondaries":true,"zp":100,"maxPower":100},"Sweet Kiss":{"bp":0,"category":"Status","type":"Fairy"},"Baton Pass":{"bp":0,"category":"Status","type":"Normal"},"Dynamic Punch":{"bp":100,"type":"Fighting","makesContact":true,"isPunch":true,"category":"Physical","secondaries":true,"zp":180,"maxPower":90},"Iron Tail":{"bp":100,"type":"Steel","makesContact":true,"category":"Physical","secondaries":true,"zp":180,"maxPower":130},"Mach Punch":{"bp":40,"type":"Fighting","priority":1,"makesContact":true,"isPunch":true,"category":"Physical","zp":100,"maxPower":70},"Megahorn":{"bp":120,"type":"Bug","makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Mud-Slap":{"bp":20,"type":"Ground","category":"Special","secondaries":true,"zp":100,"maxPower":90},"Pain Split":{"bp":0,"category":"Status","type":"Normal"},"Shadow Ball":{"bp":80,"type":"Ghost","category":"Special","secondaries":true,"isBullet":true,"zp":160,"maxPower":130},"Sludge Bomb":{"bp":90,"type":"Poison","category":"Special","secondaries":true,"isBullet":true,"zp":175,"maxPower":90},"Steel Wing":{"bp":70,"type":"Steel","makesContact":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":120},"Block":{"bp":0,"category":"Status","type":"Normal"},"Bounce":{"bp":85,"type":"Flying","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Bullet Seed":{"bp":25,"type":"Grass","multihit":[2,5],"category":"Physical","isBullet":true,"zp":140,"maxPower":130},"Charge":{"bp":0,"category":"Status","type":"Electric"},"Covet":{"bp":60,"type":"Normal","makesContact":true,"category":"Physical","zp":120,"maxPower":110},"Dive":{"bp":80,"type":"Water","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Extrasensory":{"bp":80,"type":"Psychic","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Fake Out":{"bp":40,"type":"Normal","priority":3,"makesContact":true,"category":"Physical","secondaries":true,"zp":100,"maxPower":90},"Follow Me":{"bp":0,"category":"Status","type":"Normal","priority":2},"Icicle Spear":{"bp":25,"type":"Ice","multihit":[2,5],"category":"Physical","zp":140,"maxPower":130},"Ingrain":{"bp":0,"category":"Status","type":"Grass"},"Knock Off":{"bp":65,"type":"Dark","makesContact":true,"category":"Physical","zp":120,"maxPower":120},"Leaf Blade":{"bp":90,"type":"Grass","makesContact":true,"category":"Physical","zp":175,"maxPower":130,"isSlicing":true},"Memento":{"bp":0,"category":"Status","type":"Dark"},"Overheat":{"bp":130,"type":"Fire","self":{"boosts":{"spa":-2}},"makesContact":false,"category":"Special","zp":195,"maxPower":140},"Rock Blast":{"bp":25,"type":"Rock","multihit":[2,5],"category":"Physical","isBullet":true,"zp":140,"maxPower":130},"Role Play":{"bp":0,"category":"Status","type":"Psychic"},"Sand Tomb":{"bp":35,"type":"Ground","category":"Physical","zp":100,"maxPower":90},"Skill Swap":{"bp":0,"category":"Status","type":"Psychic"},"Spit Up":{"bp":0,"type":"Normal","category":"Special","zp":100,"maxPower":100},"Stockpile":{"bp":0,"category":"Status","type":"Normal"},"Swallow":{"bp":0,"category":"Status","type":"Normal"},"Taunt":{"bp":0,"category":"Status","type":"Dark"},"Teeter Dance":{"bp":0,"category":"Status","type":"Normal","target":"allAdjacent"},"Tickle":{"bp":0,"category":"Status","type":"Normal"},"Trick":{"bp":0,"category":"Status","type":"Psychic"},"Uproar":{"bp":90,"type":"Normal","isSound":true,"category":"Special","zp":175,"maxPower":130},"Volt Tackle":{"bp":120,"type":"Electric","recoil":[33,100],"makesContact":true,"category":"Physical","secondaries":true,"zp":190,"maxPower":140},"Weather Ball":{"bp":50,"type":"Normal","category":"Special","isBullet":true,"zp":160,"maxPower":130},"Brick Break":{"bp":75,"type":"Fighting","makesContact":true,"category":"Physical","zp":140,"maxPower":90},"Endeavor":{"bp":0,"type":"Normal","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Focus Punch":{"bp":150,"type":"Fighting","makesContact":true,"isPunch":true,"category":"Physical","zp":200,"maxPower":100},"Imprison":{"bp":0,"category":"Status","type":"Psychic"},"Recycle":{"bp":0,"category":"Status","type":"Normal"},"Slack Off":{"bp":0,"category":"Status","type":"Normal"},"Torment":{"bp":0,"category":"Status","type":"Dark"},"Wish":{"bp":0,"category":"Status","type":"Normal"},"Air Cutter":{"bp":60,"type":"Flying","target":"allAdjacentFoes","category":"Special","zp":120,"maxPower":110,"isSlicing":true,"isWind":true},"Facade":{"bp":70,"type":"Normal","makesContact":true,"category":"Physical","zp":140,"maxPower":120},"Heat Wave":{"bp":95,"type":"Fire","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":175,"maxPower":130,"isWind":true},"Hyper Voice":{"bp":90,"type":"Normal","isSound":true,"target":"allAdjacentFoes","category":"Special","zp":175,"maxPower":130},"Metal Sound":{"bp":0,"category":"Status","type":"Steel","isSound":true},"Meteor Mash":{"bp":90,"type":"Steel","makesContact":true,"isPunch":true,"category":"Physical","secondaries":true,"zp":175,"maxPower":130},"Muddy Water":{"bp":90,"type":"Water","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Poison Fang":{"bp":50,"type":"Poison","makesContact":true,"isBite":true,"category":"Physical","secondaries":true,"zp":100,"maxPower":75},"Rock Tomb":{"bp":60,"type":"Rock","category":"Physical","secondaries":true,"zp":120,"maxPower":110},"Will-O-Wisp":{"bp":0,"category":"Status","type":"Fire"},"Sheer Cold":{"bp":0,"type":"Ice","category":"Special","zp":180,"maxPower":130},"Howl":{"bp":0,"category":"Status","type":"Normal","isSound":true},"Luster Purge":{"bp":95,"type":"Psychic","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Mist Ball":{"bp":95,"type":"Psychic","category":"Special","secondaries":true,"isBullet":true,"zp":175,"maxPower":130},"Aerial Ace":{"bp":60,"type":"Flying","makesContact":true,"category":"Physical","zp":120,"maxPower":110,"isSlicing":true},"Blast Burn":{"bp":150,"type":"Fire","category":"Special","zp":200,"maxPower":150},"Blaze Kick":{"bp":85,"type":"Fire","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Bulk Up":{"bp":0,"category":"Status","type":"Fighting"},"Calm Mind":{"bp":0,"category":"Status","type":"Psychic"},"Cosmic Power":{"bp":0,"category":"Status","type":"Psychic"},"Crush Claw":{"bp":75,"type":"Normal","makesContact":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":130,"isSlicing":true},"Dragon Claw":{"bp":80,"type":"Dragon","makesContact":true,"category":"Physical","zp":160,"maxPower":130,"isSlicing":true},"Dragon Dance":{"bp":0,"category":"Status","type":"Dragon"},"Eruption":{"bp":150,"type":"Fire","target":"allAdjacentFoes","category":"Special","zp":200,"maxPower":150},"Fake Tears":{"bp":0,"category":"Status","type":"Dark"},"Feather Dance":{"bp":0,"category":"Status","type":"Flying"},"Flatter":{"bp":0,"category":"Status","type":"Dark"},"Frenzy Plant":{"bp":150,"type":"Grass","category":"Special","zp":200,"maxPower":150},"Helping Hand":{"bp":0,"category":"Status","type":"Normal","priority":5},"Hydro Cannon":{"bp":150,"type":"Water","category":"Special","zp":200,"maxPower":150},"Iron Defense":{"bp":0,"category":"Status","type":"Steel"},"Mud Shot":{"bp":55,"type":"Ground","category":"Special","secondaries":true,"zp":100,"maxPower":110},"Shadow Punch":{"bp":60,"type":"Ghost","makesContact":true,"isPunch":true,"category":"Physical","zp":120,"maxPower":110},"Superpower":{"bp":120,"type":"Fighting","self":{"boosts":{"atk":-1,"def":-1}},"makesContact":true,"category":"Physical","zp":190,"maxPower":95},"Water Pulse":{"bp":60,"type":"Water","category":"Special","secondaries":true,"isPulse":true,"zp":120,"maxPower":110},"Water Spout":{"bp":150,"type":"Water","target":"allAdjacentFoes","category":"Special","zp":200,"maxPower":150},"Yawn":{"bp":0,"category":"Status","type":"Normal"},"Acupressure":{"bp":0,"type":"Normal"},"Aqua Ring":{"bp":0,"type":"Water"},"Assurance":{"bp":60,"type":"Dark","makesContact":true,"category":"Physical","zp":120,"maxPower":110},"Avalanche":{"bp":60,"type":"Ice","makesContact":true,"category":"Physical","zp":120,"maxPower":110},"Brave Bird":{"bp":120,"type":"Flying","recoil":[33,100],"makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Bug Bite":{"bp":60,"type":"Bug","makesContact":true,"category":"Physical","zp":120,"maxPower":110},"Copycat":{"bp":0,"type":"Normal"},"Crush Grip":{"bp":0,"type":"Normal","makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Defog":{"bp":0,"type":"Flying"},"Double Hit":{"bp":35,"type":"Normal","multihit":2,"makesContact":true,"category":"Physical","zp":140,"maxPower":120},"Drain Punch":{"bp":75,"type":"Fighting","drain":[1,2],"makesContact":true,"isPunch":true,"category":"Physical","zp":140,"maxPower":90},"Feint":{"bp":30,"type":"Normal","priority":2,"breaksProtect":true,"category":"Physical","zp":100,"maxPower":90},"Fire Fang":{"bp":65,"type":"Fire","makesContact":true,"isBite":true,"category":"Physical","secondaries":true,"zp":120,"maxPower":120},"Flare Blitz":{"bp":120,"type":"Fire","recoil":[33,100],"makesContact":true,"category":"Physical","secondaries":true,"zp":190,"maxPower":140},"Fling":{"bp":0,"type":"Dark","category":"Physical","zp":100,"maxPower":100},"Gravity":{"bp":0,"type":"Psychic"},"Head Smash":{"bp":150,"type":"Rock","recoil":[1,2],"makesContact":true,"category":"Physical","zp":200,"maxPower":150},"Healing Wish":{"bp":0,"type":"Psychic"},"Last Resort":{"bp":140,"type":"Normal","makesContact":true,"category":"Physical","zp":200,"maxPower":140},"Magma Storm":{"bp":100,"type":"Fire","category":"Special","zp":180,"maxPower":130},"Magnet Rise":{"bp":0,"type":"Electric"},"Metal Burst":{"bp":0,"type":"Steel","category":"Physical","zp":100,"maxPower":100},"Payback":{"bp":50,"type":"Dark","makesContact":true,"category":"Physical","zp":100,"maxPower":100},"Pluck":{"bp":60,"type":"Flying","makesContact":true,"category":"Physical","zp":120,"maxPower":110},"Power Trick":{"bp":0,"type":"Psychic"},"Roost":{"bp":0,"type":"Flying"},"Stealth Rock":{"bp":0,"type":"Rock"},"Sucker Punch":{"bp":70,"type":"Dark","priority":1,"makesContact":true,"category":"Physical","zp":140,"maxPower":120},"Switcheroo":{"bp":0,"type":"Dark"},"Tailwind":{"bp":0,"type":"Flying","isWind":true},"Toxic Spikes":{"bp":0,"type":"Poison"},"Trick Room":{"bp":0,"type":"Psychic"},"U-turn":{"bp":70,"type":"Bug","makesContact":true,"category":"Physical","zp":140,"maxPower":120},"Wood Hammer":{"bp":120,"type":"Grass","recoil":[33,100],"makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Worry Seed":{"bp":0,"type":"Grass"},"Air Slash":{"bp":75,"type":"Flying","category":"Special","secondaries":true,"zp":140,"maxPower":130,"isSlicing":true},"Aura Sphere":{"bp":80,"type":"Fighting","category":"Special","isBullet":true,"isPulse":true,"zp":160,"maxPower":90},"Bug Buzz":{"bp":90,"type":"Bug","isSound":true,"category":"Special","secondaries":true,"zp":175,"maxPower":130},"Draco Meteor":{"bp":130,"type":"Dragon","self":{"boosts":{"spa":-2}},"category":"Special","zp":195,"maxPower":140},"Dragon Pulse":{"bp":85,"type":"Dragon","category":"Special","isPulse":true,"zp":160,"maxPower":130},"Dragon Rush":{"bp":100,"type":"Dragon","makesContact":true,"category":"Physical","secondaries":true,"zp":180,"maxPower":130},"Energy Ball":{"bp":90,"type":"Grass","category":"Special","secondaries":true,"isBullet":true,"zp":175,"maxPower":130},"Gunk Shot":{"bp":120,"type":"Poison","category":"Physical","secondaries":true,"zp":190,"maxPower":95},"Gyro Ball":{"bp":0,"type":"Steel","makesContact":true,"category":"Physical","isBullet":true,"zp":160,"maxPower":130},"Leaf Storm":{"bp":130,"type":"Grass","self":{"boosts":{"spa":-2}},"category":"Special","zp":195,"maxPower":140},"Power Gem":{"bp":80,"type":"Rock","category":"Special","zp":160,"maxPower":130},"Gastro Acid":{"bp":0,"type":"Poison"},"Grass Knot":{"bp":0,"type":"Grass","makesContact":true,"category":"Special","zp":160,"maxPower":130},"Aqua Jet":{"bp":40,"type":"Water","priority":1,"makesContact":true,"category":"Physical","zp":100,"maxPower":90},"Aqua Tail":{"bp":90,"type":"Water","makesContact":true,"category":"Physical","zp":175,"maxPower":130},"Bullet Punch":{"bp":40,"type":"Steel","priority":1,"makesContact":true,"isPunch":true,"category":"Physical","zp":100,"maxPower":90},"Charge Beam":{"bp":50,"type":"Electric","category":"Special","secondaries":true,"zp":100,"maxPower":100},"Close Combat":{"bp":120,"type":"Fighting","makesContact":true,"category":"Physical","zp":190,"maxPower":95},"Cross Poison":{"bp":70,"type":"Poison","makesContact":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":85,"isSlicing":true},"Dark Pulse":{"bp":80,"type":"Dark","category":"Special","secondaries":true,"isPulse":true,"zp":160,"maxPower":130},"Discharge":{"bp":80,"type":"Electric","target":"allAdjacent","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Earth Power":{"bp":90,"type":"Ground","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Flash Cannon":{"bp":80,"type":"Steel","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Focus Blast":{"bp":120,"type":"Fighting","category":"Special","secondaries":true,"isBullet":true,"zp":190,"maxPower":95},"Giga Impact":{"bp":150,"type":"Normal","makesContact":true,"category":"Physical","zp":200,"maxPower":150},"Guard Swap":{"bp":0,"type":"Psychic"},"Hammer Arm":{"bp":100,"type":"Fighting","makesContact":true,"isPunch":true,"category":"Physical","zp":180,"maxPower":90},"Ice Fang":{"bp":65,"type":"Ice","makesContact":true,"isBite":true,"category":"Physical","secondaries":true,"zp":120,"maxPower":120},"Ice Shard":{"bp":40,"type":"Ice","priority":1,"category":"Physical","zp":100,"maxPower":90},"Iron Head":{"bp":80,"type":"Steel","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Lava Plume":{"bp":80,"type":"Fire","target":"allAdjacent","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Nasty Plot":{"bp":0,"type":"Dark"},"Night Slash":{"bp":70,"type":"Dark","makesContact":true,"category":"Physical","zp":140,"maxPower":120,"isSlicing":true},"Poison Jab":{"bp":80,"type":"Poison","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":90},"Power Swap":{"bp":0,"type":"Psychic"},"Power Whip":{"bp":120,"type":"Grass","makesContact":true,"category":"Physical","zp":190,"maxPower":140},"Psycho Cut":{"bp":70,"type":"Psychic","category":"Physical","zp":140,"maxPower":120,"isSlicing":true},"Rock Polish":{"bp":0,"type":"Rock"},"Rock Wrecker":{"bp":150,"type":"Rock","category":"Physical","isBullet":true,"zp":200,"maxPower":150},"Seed Bomb":{"bp":80,"type":"Grass","category":"Physical","isBullet":true,"zp":160,"maxPower":130},"Shadow Claw":{"bp":70,"type":"Ghost","makesContact":true,"category":"Physical","zp":140,"maxPower":120,"isSlicing":true},"Shadow Sneak":{"bp":40,"type":"Ghost","priority":1,"makesContact":true,"category":"Physical","zp":100,"maxPower":90},"Stone Edge":{"bp":100,"type":"Rock","category":"Physical","zp":180,"maxPower":130},"Thunder Fang":{"bp":65,"type":"Electric","makesContact":true,"isBite":true,"category":"Physical","secondaries":true,"zp":120,"maxPower":120},"Vacuum Wave":{"bp":40,"type":"Fighting","priority":1,"category":"Special","zp":100,"maxPower":70},"X-Scissor":{"bp":80,"type":"Bug","makesContact":true,"category":"Physical","zp":160,"maxPower":130,"isSlicing":true},"Zen Headbutt":{"bp":80,"type":"Psychic","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Electro Ball":{"bp":0,"type":"Electric","category":"Special","isBullet":true,"zp":160,"maxPower":130},"Entrainment":{"bp":0,"type":"Normal"},"Final Gambit":{"bp":0,"type":"Fighting","makesContact":false,"category":"Special","zp":180,"maxPower":100},"Frost Breath":{"bp":60,"type":"Ice","willCrit":true,"category":"Special","zp":120,"maxPower":110},"Heal Pulse":{"bp":0,"type":"Psychic","isPulse":true},"Heat Crash":{"bp":0,"type":"Fire","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Hex":{"bp":65,"type":"Ghost","category":"Special","zp":160,"maxPower":120},"Horn Leech":{"bp":75,"type":"Grass","drain":[1,2],"makesContact":true,"category":"Physical","zp":140,"maxPower":130},"Hurricane":{"bp":110,"type":"Flying","category":"Special","secondaries":true,"zp":185,"maxPower":140,"isWind":true},"Low Sweep":{"bp":65,"type":"Fighting","makesContact":true,"category":"Physical","secondaries":true,"zp":120,"maxPower":85},"Magic Room":{"bp":0,"type":"Psychic"},"Quick Guard":{"bp":0,"type":"Fighting","priority":3},"Rage Powder":{"bp":0,"type":"Bug","priority":2},"Round":{"bp":60,"type":"Normal","isSound":true,"category":"Special","zp":120,"maxPower":110},"Sacred Sword":{"bp":90,"type":"Fighting","makesContact":true,"category":"Physical","ignoreDefensive":true,"zp":175,"maxPower":90,"isSlicing":true},"Scald":{"bp":80,"type":"Water","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Simple Beam":{"bp":0,"type":"Normal"},"Snarl":{"bp":55,"type":"Dark","isSound":true,"target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":100,"maxPower":110},"Soak":{"bp":0,"type":"Water"},"Storm Throw":{"bp":60,"type":"Fighting","willCrit":true,"makesContact":true,"category":"Physical","zp":120,"maxPower":80},"Struggle Bug":{"bp":50,"type":"Bug","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":100,"maxPower":100},"Wide Guard":{"bp":0,"type":"Rock","priority":3},"Wonder Room":{"bp":0,"type":"Psychic"},"Ally Switch":{"bp":0,"type":"Psychic","priority":2},"Heavy Slam":{"bp":0,"type":"Steel","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Reflect Type":{"bp":0,"type":"Normal"},"Volt Switch":{"bp":70,"type":"Electric","category":"Special","zp":140,"maxPower":120},"Fiery Dance":{"bp":80,"type":"Fire","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Quash":{"bp":0,"type":"Dark"},"Acid Spray":{"bp":40,"type":"Poison","category":"Special","secondaries":true,"isBullet":true,"zp":100,"maxPower":70},"Acrobatics":{"bp":55,"type":"Flying","makesContact":true,"category":"Physical","zp":100,"maxPower":110},"After You":{"bp":0,"type":"Normal"},"Bulldoze":{"bp":60,"type":"Ground","target":"allAdjacent","category":"Physical","secondaries":true,"zp":120,"maxPower":110},"Circle Throw":{"bp":60,"type":"Fighting","makesContact":true,"category":"Physical","zp":120,"maxPower":80},"Clear Smog":{"bp":50,"type":"Poison","category":"Special","zp":100,"maxPower":75},"Coil":{"bp":0,"type":"Poison"},"Cotton Guard":{"bp":0,"type":"Grass"},"Dragon Tail":{"bp":60,"type":"Dragon","makesContact":true,"category":"Physical","zp":120,"maxPower":110},"Drill Run":{"bp":80,"type":"Ground","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Electroweb":{"bp":55,"type":"Electric","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":100,"maxPower":110},"Flame Charge":{"bp":50,"type":"Fire","makesContact":true,"category":"Physical","secondaries":true,"zp":100,"maxPower":100},"Foul Play":{"bp":95,"type":"Dark","makesContact":true,"category":"Physical","overrideOffensivePokemon":"target","zp":175,"maxPower":130},"Guard Split":{"bp":0,"type":"Psychic"},"Icicle Crash":{"bp":85,"type":"Ice","category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Inferno":{"bp":100,"type":"Fire","category":"Special","secondaries":true,"zp":180,"maxPower":130},"Night Daze":{"bp":90,"type":"Dark","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Power Split":{"bp":0,"type":"Psychic"},"Psyshock":{"bp":80,"type":"Psychic","category":"Special","overrideDefensiveStat":"def","zp":160,"maxPower":130},"Quiver Dance":{"bp":0,"type":"Bug"},"Razor Shell":{"bp":75,"type":"Water","makesContact":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":130,"isSlicing":true},"Shell Smash":{"bp":0,"type":"Normal"},"Shift Gear":{"bp":0,"type":"Steel"},"Sludge Wave":{"bp":95,"type":"Poison","target":"allAdjacent","category":"Special","secondaries":true,"zp":175,"maxPower":90},"Smack Down":{"bp":50,"type":"Rock","category":"Physical","zp":100,"maxPower":100},"Stored Power":{"bp":20,"type":"Psychic","category":"Special","zp":160,"maxPower":130},"Tail Slap":{"bp":25,"type":"Normal","multihit":[2,5],"makesContact":true,"category":"Physical","zp":140,"maxPower":130},"Venoshock":{"bp":65,"type":"Poison","category":"Special","zp":120,"maxPower":85},"Wild Charge":{"bp":90,"type":"Electric","recoil":[1,4],"makesContact":true,"category":"Physical","zp":175,"maxPower":130},"Fell Stinger":{"bp":50,"type":"Bug","makesContact":true,"category":"Physical","zp":100,"maxPower":100},"Flying Press":{"bp":100,"type":"Fighting","makesContact":true,"category":"Physical","zp":170,"maxPower":90},"King's Shield":{"bp":0,"type":"Steel","priority":4},"Misty Terrain":{"bp":0,"type":"Fairy"},"Mystical Fire":{"bp":75,"type":"Fire","category":"Special","secondaries":true,"zp":140,"maxPower":130},"Parabolic Charge":{"bp":65,"type":"Electric","drain":[1,2],"target":"allAdjacent","category":"Special","zp":120,"maxPower":120},"Parting Shot":{"bp":0,"type":"Dark","isSound":true},"Phantom Force":{"bp":90,"type":"Ghost","breaksProtect":true,"makesContact":true,"category":"Physical","zp":175,"maxPower":130},"Spiky Shield":{"bp":0,"type":"Grass","priority":4},"Water Shuriken":{"bp":15,"type":"Water","multihit":[2,5],"priority":1,"category":"Special","zp":100,"maxPower":90},"Electric Terrain":{"bp":0,"type":"Electric"},"Grassy Terrain":{"bp":0,"type":"Grass"},"Light of Ruin":{"bp":140,"type":"Fairy","recoil":[1,2],"category":"Special","zp":200,"maxPower":140},"Aromatic Mist":{"bp":0,"type":"Fairy"},"Baby-Doll Eyes":{"bp":0,"type":"Fairy","priority":1},"Belch":{"bp":120,"type":"Poison","category":"Special","zp":190,"maxPower":95},"Boomburst":{"bp":140,"type":"Normal","isSound":true,"target":"allAdjacent","category":"Special","zp":200,"maxPower":140},"Dazzling Gleam":{"bp":80,"type":"Fairy","target":"allAdjacentFoes","category":"Special","zp":160,"maxPower":130},"Draining Kiss":{"bp":50,"type":"Fairy","drain":[3,4],"makesContact":true,"category":"Special","zp":100,"maxPower":100},"Eerie Impulse":{"bp":0,"type":"Electric"},"Electrify":{"bp":0,"type":"Electric"},"Fairy Lock":{"bp":0,"type":"Fairy"},"Forest's Curse":{"bp":0,"type":"Grass"},"Freeze-Dry":{"bp":70,"type":"Ice","category":"Special","zp":140,"maxPower":120},"Infestation":{"bp":20,"type":"Bug","makesContact":true,"category":"Special","zp":100,"maxPower":90},"Magnetic Flux":{"bp":0,"type":"Electric"},"Moonblast":{"bp":95,"type":"Fairy","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Noble Roar":{"bp":0,"type":"Normal","isSound":true},"Nuzzle":{"bp":20,"type":"Electric","makesContact":true,"category":"Physical","secondaries":true,"zp":100,"maxPower":90},"Petal Blizzard":{"bp":90,"type":"Grass","target":"allAdjacent","category":"Physical","zp":175,"maxPower":130,"isWind":true},"Play Rough":{"bp":90,"type":"Fairy","makesContact":true,"category":"Physical","secondaries":true,"zp":175,"maxPower":130},"Sticky Web":{"bp":0,"type":"Bug"},"Topsy-Turvy":{"bp":0,"type":"Dark"},"Trick-or-Treat":{"bp":0,"type":"Ghost"},"Baneful Bunker":{"bp":0,"type":"Poison","priority":4},"Beak Blast":{"bp":120,"type":"Flying","category":"Physical","isBullet":true,"zp":180,"maxPower":130},"Ice Hammer":{"bp":100,"type":"Ice","makesContact":true,"isPunch":true,"category":"Physical","zp":180,"maxPower":130},"Instruct":{"bp":0,"type":"Psychic"},"Psychic Terrain":{"bp":0,"type":"Psychic"},"Solar Blade":{"bp":125,"type":"Grass","makesContact":true,"category":"Physical","zp":190,"maxPower":140,"isSlicing":true},"Throat Chop":{"bp":80,"type":"Dark","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Toxic Thread":{"bp":0,"type":"Poison"},"Accelerock":{"bp":40,"type":"Rock","priority":1,"makesContact":true,"category":"Physical","zp":100,"maxPower":90},"Aurora Veil":{"bp":0,"type":"Ice"},"Brutal Swing":{"bp":60,"type":"Dark","makesContact":true,"target":"allAdjacent","category":"Physical","zp":120,"maxPower":110},"Burn Up":{"bp":130,"type":"Fire","category":"Special","zp":195,"maxPower":140},"Clanging Scales":{"bp":110,"type":"Dragon","isSound":true,"target":"allAdjacentFoes","category":"Special","zp":185,"maxPower":140},"Darkest Lariat":{"bp":85,"type":"Dark","makesContact":true,"category":"Physical","ignoreDefensive":true,"zp":160,"maxPower":130},"Fire Lash":{"bp":90,"type":"Fire","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"First Impression":{"bp":100,"type":"Bug","priority":2,"makesContact":true,"category":"Physical","zp":175,"maxPower":130},"High Horsepower":{"bp":95,"type":"Ground","makesContact":true,"category":"Physical","zp":175,"maxPower":130},"Liquidation":{"bp":85,"type":"Water","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Lunge":{"bp":80,"type":"Bug","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Pollen Puff":{"bp":90,"type":"Bug","category":"Special","isBullet":true,"zp":175,"maxPower":130},"Power Trip":{"bp":20,"type":"Dark","makesContact":true,"category":"Physical","zp":160,"maxPower":130},"Psychic Fangs":{"bp":85,"type":"Psychic","makesContact":true,"isBite":true,"category":"Physical","zp":160,"maxPower":130},"Smart Strike":{"bp":70,"type":"Steel","makesContact":true,"category":"Physical","zp":140,"maxPower":120},"Sparkling Aria":{"bp":90,"type":"Water","isSound":true,"target":"allAdjacent","category":"Special","secondaries":true,"zp":175,"maxPower":130},"Speed Swap":{"bp":0,"type":"Psychic"},"Spirit Shackle":{"bp":90,"type":"Ghost","category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Stomping Tantrum":{"bp":75,"type":"Ground","makesContact":true,"category":"Physical","zp":140,"maxPower":130},"Strength Sap":{"bp":0,"type":"Grass"},"Tearful Look":{"bp":0,"type":"Normal"},"Trop Kick":{"bp":85,"type":"Grass","makesContact":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":120},"Zing Zap":{"bp":80,"type":"Electric","makesContact":true,"category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Apple Acid":{"bp":90,"type":"Grass","category":"Special","secondaries":true,"zp":160,"maxPower":130},"Aura Wheel":{"bp":110,"type":"Electric","category":"Physical","secondaries":true,"zp":185,"maxPower":140},"Body Press":{"bp":80,"type":"Fighting","makesContact":true,"category":"Physical","overrideOffensiveStat":"def","zp":160,"maxPower":90},"Breaking Swipe":{"bp":60,"type":"Dragon","makesContact":true,"target":"allAdjacentFoes","category":"Physical","secondaries":true,"zp":120,"maxPower":110},"Burning Jealousy":{"bp":70,"type":"Fire","target":"allAdjacentFoes","category":"Special","secondaries":true,"zp":140,"maxPower":120},"Clangorous Soul":{"bp":0,"type":"Dragon","isSound":true},"Coaching":{"bp":0,"type":"Fighting","category":"Status"},"Corrosive Gas":{"bp":0,"type":"Poison","category":"Status","target":"allAdjacent"},"Court Change":{"bp":0,"type":"Normal"},"Decorate":{"bp":0,"type":"Fairy"},"Dragon Darts":{"bp":50,"type":"Dragon","multihit":2,"category":"Physical","zp":100,"maxPower":130},"Dragon Energy":{"bp":150,"type":"Dragon","category":"Special","target":"allAdjacentFoes","zp":200,"maxPower":150},"Drum Beating":{"bp":80,"type":"Grass","category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Dual Wingbeat":{"bp":40,"type":"Flying","category":"Physical","makesContact":true,"multihit":2,"zp":100,"maxPower":130},"Eerie Spell":{"bp":80,"type":"Psychic","category":"Special","isSound":true,"secondaries":true,"zp":160,"maxPower":130},"Expanding Force":{"bp":80,"type":"Psychic","category":"Special","zp":160,"maxPower":130},"Flip Turn":{"bp":60,"type":"Water","category":"Physical","makesContact":true,"zp":120,"maxPower":110},"Grassy Glide":{"bp":55,"type":"Grass","category":"Physical","makesContact":true,"zp":100,"maxPower":110},"Grav Apple":{"bp":90,"type":"Grass","category":"Physical","secondaries":true,"zp":160,"maxPower":130},"Jaw Lock":{"bp":80,"type":"Dark","makesContact":true,"isBite":true,"category":"Physical","zp":160,"maxPower":130},"Lash Out":{"bp":75,"type":"Dark","makesContact":true,"category":"Physical","zp":140,"maxPower":130},"Life Dew":{"bp":0,"type":"Water"},"Magic Powder":{"bp":0,"type":"Psychic"},"Meteor Assault":{"bp":170,"type":"Fighting","category":"Physical","zp":200,"maxPower":100},"Meteor Beam":{"bp":120,"type":"Rock","category":"Special","zp":190,"maxPower":140},"Misty Explosion":{"bp":100,"type":"Fairy","category":"Special","target":"allAdjacent","zp":180,"maxPower":130},"No Retreat":{"bp":0,"type":"Fighting"},"Octolock":{"bp":0,"type":"Fighting"},"Overdrive":{"bp":80,"type":"Electric","isSound":true,"target":"allAdjacentFoes","category":"Special","zp":160,"maxPower":130},"Poltergeist":{"bp":110,"type":"Ghost","category":"Physical","zp":185,"maxPower":140},"Pyro Ball":{"bp":120,"type":"Fire","category":"Physical","secondaries":true,"isBullet":true,"zp":190,"maxPower":140},"Rising Voltage":{"bp":70,"type":"Electric","category":"Special","zp":140,"maxPower":140},"Scale Shot":{"bp":25,"type":"Dragon","category":"Physical","multihit":[2,5],"zp":140,"maxPower":130},"Shell Side Arm":{"bp":90,"type":"Poison","category":"Special","secondaries":true,"zp":175,"maxPower":90},"Snap Trap":{"bp":35,"type":"Steel","makesContact":true,"category":"Physical","zp":100,"maxPower":90},"Snipe Shot":{"bp":85,"type":"Water","category":"Special","zp":160,"maxPower":130},"Scorching Sands":{"bp":70,"type":"Ground","category":"Special","secondaries":true,"zp":140,"maxPower":120},"Skitter Smack":{"bp":70,"type":"Bug","category":"Physical","makesContact":true,"secondaries":true,"zp":140,"maxPower":120},"Spirit Break":{"bp":75,"type":"Fairy","makesContact":true,"category":"Physical","secondaries":true,"zp":140,"maxPower":130},"Steel Beam":{"bp":140,"type":"Steel","mindBlownRecoil":true,"category":"Special","zp":200,"maxPower":140},"Steel Roller":{"bp":130,"type":"Steel","category":"Physical","makesContact":true,"zp":195,"maxPower":140},"Terrain Pulse":{"bp":50,"type":"Normal","category":"Special","isPulse":true,"zp":160,"maxPower":130},"Triple Axel":{"bp":20,"type":"Ice","category":"Physical","makesContact":true,"multihit":3,"multiaccuracy":true,"zp":120,"maxPower":140},"Stuff Cheeks":{"bp":0,"type":"Normal"},"Teatime":{"bp":0,"type":"Normal"},"Thunder Cage":{"bp":80,"type":"Electric","category":"Special","zp":160,"maxPower":130},"Aqua Cutter":{"bp":70,"type":"Water","category":"Physical","zp":140,"maxPower":120,"isSlicing":true},"Alluring Voice":{"bp":80,"type":"Fairy","category":"Special","zp":160,"maxPower":130,"secondaries":true,"isSound":true},"Aqua Step":{"bp":80,"type":"Water","category":"Physical","zp":160,"maxPower":130,"secondaries":true,"makesContact":true},"Armor Cannon":{"bp":120,"type":"Fire","category":"Special","zp":190,"maxPower":140},"Axe Kick":{"bp":120,"type":"Fighting","category":"Physical","zp":190,"maxPower":95,"secondaries":true,"hasCrashDamage":true,"makesContact":true},"Barb Barrage":{"bp":60,"type":"Poison","category":"Physical","zp":120,"maxPower":80,"secondaries":true},"Bitter Blade":{"bp":90,"type":"Fire","category":"Physical","zp":175,"maxPower":130,"makesContact":true,"isSlicing":true,"drain":[1,2]},"Bitter Malice":{"bp":75,"type":"Ghost","category":"Special","zp":140,"maxPower":130,"secondaries":true},"Ceaseless Edge":{"bp":65,"type":"Dark","category":"Physical","zp":120,"maxPower":120,"makesContact":true,"isSlicing":true,"secondaries":true},"Chilling Water":{"bp":50,"type":"Water","category":"Special","zp":100,"maxPower":100,"secondaries":true},"Chilly Reception":{"bp":0,"type":"Ice","category":"Status"},"Comeuppance":{"bp":0,"type":"Dark","category":"Physical","zp":100,"maxPower":100,"makesContact":true},"Doodle":{"bp":0,"type":"Normal","category":"Status"},"Double Shock":{"bp":120,"type":"Electric","category":"Physical","zp":190,"maxPower":140,"makesContact":true,"isPunch":true},"Dire Claw":{"bp":80,"type":"Poison","category":"Physical","zp":160,"maxPower":90,"makesContact":true,"secondaries":true,"isSlicing":true},"Dragon Cheer":{"bp":0,"type":"Dragon","isSound":true},"Electro Shot":{"bp":130,"type":"Electric","category":"Special","zp":195,"maxPower":140},"Fickle Beam":{"bp":80,"type":"Dragon","category":"Special","zp":160,"maxPower":130},"Flower Trick":{"bp":70,"type":"Grass","category":"Physical","willCrit":true,"zp":140,"maxPower":120},"Gigaton Hammer":{"bp":160,"type":"Steel","category":"Physical","zp":200,"maxPower":150},"Glaive Rush":{"bp":120,"type":"Dragon","category":"Physical","zp":190,"maxPower":140,"makesContact":true},"Hard Press":{"bp":0,"type":"Steel","category":"Physical","zp":100,"maxPower":100,"makesContact":true},"Headlong Rush":{"bp":120,"type":"Ground","category":"Physical","zp":190,"maxPower":140,"makesContact":true,"isPunch":true},"Ice Spinner":{"bp":80,"type":"Ice","category":"Physical","zp":160,"maxPower":130,"makesContact":true},"Infernal Parade":{"bp":65,"type":"Ghost","category":"Special","zp":120,"maxPower":110,"secondaries":true},"Jet Punch":{"bp":60,"type":"Water","category":"Physical","zp":120,"maxPower":110,"makesContact":true,"isPunch":true,"priority":1},"Kowtow Cleave":{"bp":85,"type":"Dark","category":"Physical","zp":160,"maxPower":130,"makesContact":true,"isSlicing":true},"Last Respects":{"bp":50,"type":"Ghost","category":"Physical","zp":100,"maxPower":100},"Lumina Crash":{"bp":80,"type":"Psychic","category":"Special","zp":160,"maxPower":130,"secondaries":true},"Make It Rain":{"bp":120,"type":"Steel","category":"Special","zp":190,"maxPower":140,"target":"allAdjacentFoes","self":{"boosts":{"spa":-2}}},"Matcha Gotcha":{"bp":80,"type":"Grass","category":"Special","target":"allAdjacentFoes","zp":160,"maxPower":130,"secondaries":true,"drain":[1,2]},"Mortal Spin":{"bp":30,"type":"Poison","category":"Physical","zp":100,"maxPower":70,"makesContact":true,"secondaries":true,"target":"allAdjacentFoes"},"Mountain Gale":{"bp":120,"type":"Ice","category":"Physical","zp":180,"maxPower":130,"secondaries":true},"Order Up":{"bp":80,"type":"Dragon","category":"Physical","zp":160,"maxPower":130,"isPulse":true},"Population Bomb":{"bp":20,"type":"Normal","category":"Physical","zp":100,"maxPower":90,"makesContact":true,"isSlicing":true,"multihit":10,"multiaccuracy":true},"Pounce":{"bp":50,"type":"Bug","category":"Physical","zp":100,"maxPower":100,"makesContact":true,"secondaries":true},"Psychic Noise":{"bp":75,"type":"Psychic","category":"Special","zp":140,"maxPower":130,"secondaries":true,"isSound":true},"Psyshield Bash":{"bp":90,"type":"Psychic","category":"Physical","zp":140,"maxPower":120,"makesContact":true,"secondaries":true},"Rage Fist":{"bp":50,"type":"Ghost","category":"Physical","zp":100,"maxPower":100,"makesContact":true,"isPunch":true},"Raging Bull":{"bp":90,"type":"Normal","category":"Physical","zp":175,"maxPower":130,"makesContact":true},"Raging Fury":{"bp":120,"type":"Fire","category":"Physical","zp":190,"maxPower":140},"Revival Blessing":{"bp":0,"type":"Normal","category":"Status"},"Salt Cure":{"bp":40,"type":"Rock","category":"Physical","zp":100,"maxPower":90,"secondaries":true},"Shed Tail":{"bp":0,"type":"Normal","category":"Status"},"Shelter":{"bp":0,"type":"Steel","category":"Status"},"Snowscape":{"bp":0,"type":"Ice","category":"Status"},"Spicy Extract":{"bp":0,"type":"Grass","category":"Status"},"Stone Axe":{"bp":65,"type":"Rock","category":"Physical","zp":120,"maxPower":120,"makesContact":true,"isSlicing":true,"secondaries":true},"Supercell Slam":{"bp":100,"type":"Electric","category":"Physical","zp":180,"maxPower":130,"makesContact":true,"hasCrashDamage":true},"Syrup Bomb":{"bp":60,"type":"Grass","category":"Special","zp":120,"maxPower":110,"isBullet":true,"secondaries":true},"Temper Flare":{"bp":75,"type":"Fire","category":"Physical","zp":140,"maxPower":130,"makesContact":true},"Tidy Up":{"bp":0,"type":"Normal","category":"Status"},"Torch Song":{"bp":80,"type":"Fire","category":"Special","zp":160,"maxPower":130,"secondaries":true,"isSound":true},"Trailblaze":{"bp":50,"type":"Grass","category":"Physical","zp":100,"maxPower":100,"secondaries":true,"makesContact":true},"Triple Arrows":{"bp":90,"type":"Fighting","category":"Physical","zp":175,"maxPower":90,"secondaries":true},"Twin Beam":{"bp":40,"type":"Psychic","category":"Special","zp":100,"maxPower":90,"multihit":2},"Upper Hand":{"bp":65,"type":"Fighting","category":"Physical","zp":120,"maxPower":85,"makesContact":true,"secondaries":true,"priority":3},"Wave Crash":{"bp":120,"type":"Water","category":"Physical","zp":190,"maxPower":140,"makesContact":true,"recoil":[33,100]},"Anchor Shot":{"bp":90},"Astral Barrage":{"bp":110},"Blood Moon":{"bp":130},"Bolt Beak":{"bp":80},"Dragon Hammer":{"bp":100},"Fishious Rend":{"bp":80},"Gear Grind":{"bp":60},"Hyper Drill":{"bp":120},"Metal Claw":{"isSlicing":true},"Revelation Dance":{"bp":100},"Triple Dive":{"bp":35}};

};
modules["index"]=function(require,module,exports){
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });

exports.calculate = calculate;
exports.calcStat = calcStat;
const data_1 = require("./data");
const A = __importStar(require("./adaptable"));
const Acalculate = exports.calculate;
function calculate(gen, attacker, defender, move, field) {
    return (Acalculate || A.calculate)(typeof gen === 'number' ? data_1.Generations.get(gen) : gen, attacker, defender, move, field);
}
class Move extends A.Move {
    constructor(gen, name, options = {}) {
        super(typeof gen === 'number' ? data_1.Generations.get(gen) : gen, name, options);
    }
}
exports.Move = Move;
class Pokemon extends A.Pokemon {
    constructor(gen, name, options = {}) {
        super(typeof gen === 'number' ? data_1.Generations.get(gen) : gen, name, options);
    }
    static getForme(gen, speciesName, item, moveName) {
        return A.Pokemon.getForme(typeof gen === 'number' ? data_1.Generations.get(gen) : gen, speciesName, item, moveName);
    }
}
exports.Pokemon = Pokemon;
function calcStat(gen, stat, base, iv, ev, level, nature) {
    return A.Stats.calcStat(typeof gen === 'number' ? data_1.Generations.get(gen) : gen, stat === 'spc' ? 'spa' : stat, base, iv, ev, level, nature);
}
var field_1 = require("./field");
Object.defineProperty(exports, "Field", { enumerable: true, get: function () { return field_1.Field; } });
Object.defineProperty(exports, "Side", { enumerable: true, get: function () { return field_1.Side; } });
var result_1 = require("./result");
Object.defineProperty(exports, "Result", { enumerable: true, get: function () { return result_1.Result; } });
var index_1 = require("./data/index");
Object.defineProperty(exports, "Generations", { enumerable: true, get: function () { return index_1.Generations; } });
var util_1 = require("./util");
Object.defineProperty(exports, "toID", { enumerable: true, get: function () { return util_1.toID; } });
var abilities_1 = require("./data/abilities");
Object.defineProperty(exports, "ABILITIES", { enumerable: true, get: function () { return abilities_1.ABILITIES; } });
var items_1 = require("./data/items");
Object.defineProperty(exports, "ITEMS", { enumerable: true, get: function () { return items_1.ITEMS; } });
Object.defineProperty(exports, "MEGA_STONES", { enumerable: true, get: function () { return items_1.MEGA_STONES; } });
var moves_1 = require("./data/moves");
Object.defineProperty(exports, "MOVES", { enumerable: true, get: function () { return moves_1.MOVES; } });
var species_1 = require("./data/species");
Object.defineProperty(exports, "SPECIES", { enumerable: true, get: function () { return species_1.SPECIES; } });
var natures_1 = require("./data/natures");
Object.defineProperty(exports, "NATURES", { enumerable: true, get: function () { return natures_1.NATURES; } });
var types_1 = require("./data/types");
Object.defineProperty(exports, "TYPE_CHART", { enumerable: true, get: function () { return types_1.TYPE_CHART; } });
var stats_1 = require("./stats");
Object.defineProperty(exports, "STATS", { enumerable: true, get: function () { return stats_1.STATS; } });
Object.defineProperty(exports, "Stats", { enumerable: true, get: function () { return stats_1.Stats; } });
//# sourceMappingURL=index.js.map
};
modules["util"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toID = toID;
exports.error = error;
exports.assignWithout = assignWithout;
exports.extend = extend;
function toID(text) {
    const lcase = ('' + text).toLowerCase();
    if (lcase === 'flabébé') {
        return 'flabebe';
    }
    return lcase.replace(/[^a-z0-9]+/g, '');
}
function error(err, msg) {
    if (err) {
        throw new Error(msg);
    }
    else {
        console.log(msg);
    }
}
function assignWithout(a, b, exclude) {
    for (const key in b) {
        if (Object.prototype.hasOwnProperty.call(b, key) && !exclude.has(key)) {
            a[key] = b[key];
        }
    }
}
const class2Type = {
    '[object Boolean]': 'boolean',
    '[object Number]': 'number',
    '[object String]': 'string',
    '[object Function]': 'function',
    '[object Array]': 'array',
    '[object Date]': 'date',
    '[object RegExp]': 'regexp',
    '[object Object]': 'object',
    '[object Error]': 'error',
};
const coreToString = class2Type.toString;
const coreHasOwn = class2Type.hasOwnProperty;
function isFunction(obj) {
    return getType(obj) === 'function';
}
function isWindow(obj) {
    return obj != null && obj === obj.window;
}
function getType(obj) {
    if (obj == null) {
        return String(obj);
    }
    return typeof obj === 'object' || typeof obj === 'function'
        ? class2Type[coreToString.call(obj)] || 'object'
        : typeof obj;
}
function isPlainObject(obj) {
    if (getType(obj) !== 'object' || obj.nodeType || isWindow(obj)) {
        return false;
    }
    try {
        if (obj.constructor && !coreHasOwn.call(obj.constructor.prototype, 'isPrototypeOf')) {
            return false;
        }
    }
    catch (e) {
        return false;
    }
    return true;
}
function extend(...args) {
    let options, name, src, copy, copyIsArray, clone;
    let target = args[0] || {};
    let i = 1;
    let deep = false;
    const length = args.length;
    if (typeof target === 'boolean') {
        deep = target;
        target = args[1] || {};
        i = 2;
    }
    if (typeof target !== 'object' && !isFunction(target)) {
        target = {};
    }
    if (length === i) {
        target = this;
        --i;
    }
    for (; i < length; i++) {
        if ((options = args[i]) != null) {
            for (name in options) {
                src = target[name];
                copy = options[name];
                if (target === copy) {
                    continue;
                }
                if (deep && copy && (isPlainObject(copy) || (copyIsArray = Array.isArray(copy)))) {
                    if (copyIsArray) {
                        copyIsArray = false;
                        clone = src && Array.isArray(src) ? src : [];
                    }
                    else {
                        clone = src && isPlainObject(src) ? src : {};
                    }
                    target[name] = extend(deep, clone, copy);
                }
                else if (copy !== undefined) {
                    target[name] = copy;
                }
            }
        }
    }
    return target;
}
//# sourceMappingURL=util.js.map
};
modules["adaptable"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

var calc_1 = require("./calc");
Object.defineProperty(exports, "calculate", { enumerable: true, get: function () { return calc_1.calculate; } });
var pokemon_1 = require("./pokemon");
Object.defineProperty(exports, "Pokemon", { enumerable: true, get: function () { return pokemon_1.Pokemon; } });
var move_1 = require("./move");
Object.defineProperty(exports, "Move", { enumerable: true, get: function () { return move_1.Move; } });
var field_1 = require("./field");
Object.defineProperty(exports, "Field", { enumerable: true, get: function () { return field_1.Field; } });
Object.defineProperty(exports, "Side", { enumerable: true, get: function () { return field_1.Side; } });
var result_1 = require("./result");
Object.defineProperty(exports, "Result", { enumerable: true, get: function () { return result_1.Result; } });
var stats_1 = require("./stats");
Object.defineProperty(exports, "Stats", { enumerable: true, get: function () { return stats_1.Stats; } });
//# sourceMappingURL=adaptable.js.map
};
modules["move"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

exports.getZMoveName = getZMoveName;
exports.getMaxMoveName = getMaxMoveName;
const util_1 = require("./util");
const SPECIAL = ['Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Psychic', 'Dark', 'Dragon'];
class Move {
    constructor(gen, name, options = {}) {
        var _a, _b;
        name = options.name || name;
        this.originalName = name;
        let data = (0, util_1.extend)(true, { name }, gen.moves.get((0, util_1.toID)(name)), options.overrides);
        this.hits = 1;
        if (options.useMax && data.maxMove) {
            const maxMoveName = getMaxMoveName(gen, data.type, data.name, !!(data.category === 'Status'), options.ability, options.overrideMove);
            const maxMove = gen.moves.get((0, util_1.toID)(maxMoveName));
            const maxPower = () => {
                if (['G-Max Drum Solo', 'G-Max Fire Ball', 'G-Max Hydrosnipe'].includes(maxMoveName)) {
                    return 160;
                }
                if (maxMove.basePower === 10 || maxMoveName === 'Max Flare') {
                    return data.maxMove.basePower;
                }
                return maxMove.basePower;
            };
            data = (0, util_1.extend)(true, {}, maxMove, {
                name: maxMoveName,
                basePower: maxPower(),
                category: data.category,
            });
        }
        if (options.useZ && ((_a = data.zMove) === null || _a === void 0 ? void 0 : _a.basePower)) {
            const zMoveName = getZMoveName(data.name, data.type, options.item);
            const zMove = gen.moves.get((0, util_1.toID)(zMoveName));
            data = (0, util_1.extend)(true, {}, zMove, {
                name: zMoveName,
                basePower: zMove.basePower === 1 ? data.zMove.basePower : zMove.basePower,
                category: data.category,
            });
        }
        else {
            if (data.multihit) {
                if (data.multiaccuracy && typeof data.multihit === 'number') {
                    this.hits = options.hits || data.multihit;
                }
                else {
                    if (typeof data.multihit === 'number') {
                        this.hits = data.multihit;
                    }
                    else if (options.hits) {
                        this.hits = options.hits;
                    }
                    else {
                        this.hits = (options.ability === 'Skill Link')
                            ? data.multihit[1]
                            : data.multihit[0] + 1;
                    }
                }
            }
            this.timesUsedWithMetronome = options.timesUsedWithMetronome;
        }
        this.gen = gen;
        this.name = data.name;
        this.ability = options.ability;
        this.item = options.item;
        this.useZ = options.useZ;
        this.useMax = options.useMax;
        this.overrideMove = options.overrideMove;
        this.overrides = options.overrides;
        this.bp = data.basePower;
        const typelessDamage = ((gen.num === 0 || gen.num >= 2) && data.id === 'struggle') ||
            ((gen.num > 0 && gen.num <= 4) && ['futuresight', 'doomdesire'].includes(data.id));
        this.type = typelessDamage ? '???' : data.type;
        this.category = data.category ||
            (gen.num > 0 && gen.num < 4
                ? (SPECIAL.includes(data.type) ? 'Special' : 'Physical')
                : 'Status');
        const stat = this.category === 'Special' ? 'spa' : 'atk';
        if (((_b = data.self) === null || _b === void 0 ? void 0 : _b.boosts) && data.self.boosts[stat] && data.self.boosts[stat] < 0) {
            this.dropsStats = Math.abs(data.self.boosts[stat]);
        }
        this.timesUsed = options.timesUsed || 1;
        this.secondaries = data.secondaries;
        this.target = data.target || 'any';
        this.recoil = data.recoil;
        this.hasCrashDamage = !!data.hasCrashDamage;
        this.mindBlownRecoil = !!data.mindBlownRecoil;
        this.struggleRecoil = !!data.struggleRecoil;
        this.isCrit = !!options.isCrit || !!data.willCrit ||
            gen.num === 1 && ['crabhammer', 'razorleaf', 'slash', 'karate chop'].includes(data.id);
        this.isStellarFirstUse = !!options.isStellarFirstUse;
        this.drain = data.drain;
        this.flags = data.flags;
        this.priority = data.priority || 0;
        this.ignoreDefensive = !!data.ignoreDefensive;
        this.overrideOffensiveStat = data.overrideOffensiveStat;
        this.overrideDefensiveStat = data.overrideDefensiveStat;
        this.overrideOffensivePokemon = data.overrideOffensivePokemon;
        this.overrideDefensivePokemon = data.overrideDefensivePokemon;
        this.breaksProtect = !!data.breaksProtect;
        this.isZ = !!data.isZ;
        this.isMax = !!data.isMax;
        this.multiaccuracy = !!data.multiaccuracy;
        if (!this.bp) {
            if (['return', 'frustration', 'pikapapow', 'veeveevolley'].includes(data.id)) {
                this.bp = 102;
            }
        }
    }
    named(...names) {
        return names.includes(this.name);
    }
    hasType(...types) {
        return types.includes(this.type);
    }
    clone() {
        return new Move(this.gen, this.originalName, {
            ability: this.ability,
            item: this.item,
            useZ: this.useZ,
            useMax: this.useMax,
            overrideMove: this.overrideMove,
            isCrit: this.isCrit,
            isStellarFirstUse: this.isStellarFirstUse,
            hits: this.hits,
            timesUsed: this.timesUsed,
            timesUsedWithMetronome: this.timesUsedWithMetronome,
            overrides: this.overrides,
        });
    }
}
exports.Move = Move;
function getZMoveName(moveName, moveType, item) {
    item = item || '';
    if (moveName.includes('Hidden Power'))
        return 'Breakneck Blitz';
    if (moveName === 'Clanging Scales' && item === 'Kommonium Z')
        return 'Clangorous Soulblaze';
    if (moveName === 'Darkest Lariat' && item === 'Incinium Z')
        return 'Malicious Moonsault';
    if (moveName === 'Giga Impact' && item === 'Snorlium Z')
        return 'Pulverizing Pancake';
    if (moveName === 'Moongeist Beam' && item === 'Lunalium Z')
        return 'Menacing Moonraze Maelstrom';
    if (moveName === 'Photon Geyser' && item === 'Ultranecrozium Z') {
        return 'Light That Burns the Sky';
    }
    if (moveName === 'Play Rough' && item === 'Mimikium Z')
        return 'Let\'s Snuggle Forever';
    if (moveName === 'Psychic' && item === 'Mewnium Z')
        return 'Genesis Supernova';
    if (moveName === 'Sparkling Aria' && item === 'Primarium Z')
        return 'Oceanic Operetta';
    if (moveName === 'Spectral Thief' && item === 'Marshadium Z') {
        return 'Soul-Stealing 7-Star Strike';
    }
    if (moveName === 'Spirit Shackle' && item === 'Decidium Z')
        return 'Sinister Arrow Raid';
    if (moveName === 'Stone Edge' && item === 'Lycanium Z')
        return 'Splintered Stormshards';
    if (moveName === 'Sunsteel Strike' && item === 'Solganium Z')
        return 'Searing Sunraze Smash';
    if (moveName === 'Volt Tackle' && item === 'Pikanium Z')
        return 'Catastropika';
    if (moveName === 'Nature\'s Madness' && item === 'Tapunium Z')
        return 'Guardian of Alola';
    if (moveName === 'Thunderbolt') {
        if (item === 'Aloraichium Z')
            return 'Stoked Sparksurfer';
        if (item === 'Pikashunium Z')
            return '10,000,000 Volt Thunderbolt';
    }
    return ZMOVES_TYPING[moveType];
}
const ZMOVES_TYPING = {
    Bug: 'Savage Spin-Out',
    Dark: 'Black Hole Eclipse',
    Dragon: 'Devastating Drake',
    Electric: 'Gigavolt Havoc',
    Fairy: 'Twinkle Tackle',
    Fighting: 'All-Out Pummeling',
    Fire: 'Inferno Overdrive',
    Flying: 'Supersonic Skystrike',
    Ghost: 'Never-Ending Nightmare',
    Grass: 'Bloom Doom',
    Ground: 'Tectonic Rage',
    Ice: 'Subzero Slammer',
    Normal: 'Breakneck Blitz',
    Poison: 'Acid Downpour',
    Psychic: 'Shattered Psyche',
    Rock: 'Continental Crush',
    Steel: 'Corkscrew Crash',
    Water: 'Hydro Vortex',
};
function getMaxMoveName(gen, moveType, moveName, isStatus, pokemonAbility, isGmax) {
    if (isStatus)
        return 'Max Guard';
    if (pokemonAbility === 'Normalize')
        moveType = 'Normal';
    if (moveType === 'Normal' && !(moveName === 'Weather Ball' || moveName === 'Terrain Pulse')) {
        if (pokemonAbility === 'Pixilate')
            moveType = 'Fairy';
        if (pokemonAbility === 'Aerilate')
            moveType = 'Flying';
        if (pokemonAbility === 'Refrigerate')
            moveType = 'Ice';
        if (pokemonAbility === 'Galvanize')
            moveType = 'Electric';
    }
    if (isGmax && moveType === gen.moves.get((0, util_1.toID)(isGmax)).type) {
        return isGmax;
    }
    return 'Max ' + MAXMOVES_TYPING[moveType];
}
const MAXMOVES_TYPING = {
    Bug: 'Flutterby',
    Dark: 'Darkness',
    Dragon: 'Wyrmwind',
    Electric: 'Lightning',
    Fairy: 'Starfall',
    Fighting: 'Knuckle',
    Fire: 'Flare',
    Flying: 'Airstream',
    Ghost: 'Phantasm',
    Grass: 'Overgrowth',
    Ground: 'Quake',
    Ice: 'Hailstorm',
    Normal: 'Strike',
    Poison: 'Ooze',
    Psychic: 'Mindstorm',
    Rock: 'Rockfall',
    Steel: 'Steelspike',
    Water: 'Geyser',
};
//# sourceMappingURL=move.js.map
};
modules["field"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

class Field {
    constructor(field = {}) {
        this.gameType = field.gameType || 'Singles';
        this.terrain = field.terrain;
        this.weather = field.weather;
        this.isMagicRoom = !!field.isMagicRoom;
        this.isWonderRoom = !!field.isWonderRoom;
        this.isGravity = !!field.isGravity;
        this.isAuraBreak = field.isAuraBreak || false;
        this.isFairyAura = field.isFairyAura || false;
        this.isDarkAura = field.isDarkAura || false;
        this.isBeadsOfRuin = field.isBeadsOfRuin || false;
        this.isSwordOfRuin = field.isSwordOfRuin || false;
        this.isTabletsOfRuin = field.isTabletsOfRuin || false;
        this.isVesselOfRuin = field.isVesselOfRuin || false;
        this.attackerSide = new Side(field.attackerSide || {});
        this.defenderSide = new Side(field.defenderSide || {});
    }
    hasWeather(...weathers) {
        return !!(this.weather && weathers.includes(this.weather));
    }
    hasTerrain(...terrains) {
        return !!(this.terrain && terrains.includes(this.terrain));
    }
    swap() {
        [this.attackerSide, this.defenderSide] = [this.defenderSide, this.attackerSide];
        return this;
    }
    clone() {
        return new Field({
            gameType: this.gameType,
            weather: this.weather,
            terrain: this.terrain,
            isMagicRoom: this.isMagicRoom,
            isWonderRoom: this.isWonderRoom,
            isGravity: this.isGravity,
            attackerSide: this.attackerSide,
            defenderSide: this.defenderSide,
            isAuraBreak: this.isAuraBreak,
            isDarkAura: this.isDarkAura,
            isFairyAura: this.isFairyAura,
            isBeadsOfRuin: this.isBeadsOfRuin,
            isSwordOfRuin: this.isSwordOfRuin,
            isTabletsOfRuin: this.isTabletsOfRuin,
            isVesselOfRuin: this.isVesselOfRuin,
        });
    }
}
exports.Field = Field;
class Side {
    constructor(side = {}) {
        this.spikes = side.spikes || 0;
        this.steelsurge = !!side.steelsurge;
        this.vinelash = !!side.vinelash;
        this.wildfire = !!side.wildfire;
        this.cannonade = !!side.cannonade;
        this.volcalith = !!side.volcalith;
        this.isSR = !!side.isSR;
        this.isReflect = !!side.isReflect;
        this.isLightScreen = !!side.isLightScreen;
        this.isProtected = !!side.isProtected;
        this.isSeeded = !!side.isSeeded;
        this.isNightmared = !!side.isNightmared;
        this.isSaltCured = !!side.isSaltCured;
        this.isForesight = !!side.isForesight;
        this.isCharge = !!side.isCharge;
        this.isFireBoost = !!side.isFireBoost;
        this.isTailwind = !!side.isTailwind;
        this.isHelpingHand = !!side.isHelpingHand;
        this.isFlowerGift = !!side.isFlowerGift;
        this.isPowerTrick = !!side.isPowerTrick;
        this.isFriendGuard = !!side.isFriendGuard;
        this.isAuroraVeil = !!side.isAuroraVeil;
        this.isBattery = !!side.isBattery;
        this.isPowerSpot = !!side.isPowerSpot;
        this.isSteelySpirit = !!side.isSteelySpirit;
        this.isSwitching = side.isSwitching;
    }
    clone() {
        return new Side(this);
    }
}
exports.Side = Side;
//# sourceMappingURL=field.js.map
};
modules["state"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
//# sourceMappingURL=state.js.map
};
modules["champions-pokedex"]=function(require,module,exports){
window.CHAMPIONS_POKEDEX={"Venusaur":{"name":"Venusaur","stats":[80,82,83,100,100,80],"types":["Planta","Veneno"],"abilities":["Clorofila","Espesura"]},"Mega-Venusaur":{"name":"Mega-Venusaur","stats":[80,100,123,122,120,80],"types":["Planta","Veneno"],"abilities":["Sebo"]},"Charizard":{"name":"Charizard","stats":[78,84,78,109,85,100],"types":["Fuego","Volador"],"abilities":["Mar Llamas","Poder Solar"]},"Mega-Charizard-X":{"name":"Mega-Charizard X","stats":[78,130,111,130,85,100],"types":["Fuego","Dragón"],"abilities":["Garra Dura"]},"Mega-Charizard-Y":{"name":"Mega-Charizard Y","stats":[78,104,78,159,115,100],"types":["Fuego","Volador"],"abilities":["Sequía"]},"Blastoise":{"name":"Blastoise","stats":[79,83,100,85,105,78],"types":["Agua"],"abilities":["Cura Lluvia","Torrente"]},"Mega-Blastoise":{"name":"Mega-Blastoise","stats":[79,103,120,135,115,78],"types":["Agua"],"abilities":["Megadisparador"]},"Beedrill":{"name":"Beedrill","stats":[65,90,40,45,80,75],"types":["Bicho","Veneno"],"abilities":["Francotirador","Enjambre"]},"Mega-Beedrill":{"name":"Mega-Beedrill","stats":[65,150,40,15,80,145],"types":["Bicho","Veneno"],"abilities":["Adaptable"]},"Pidgeot":{"name":"Pidgeot","stats":[83,80,75,70,70,101],"types":["Normal","Volador"],"abilities":["Sacapecho","Vista Lince","Tumbos"]},"Mega-Pidgeot":{"name":"Mega-Pidgeot","stats":[83,80,80,135,80,121],"types":["Normal","Volador"],"abilities":["Indefenso"]},"Arbok":{"name":"Arbok","stats":[60,95,69,65,79,80],"types":["Veneno"],"abilities":["Intimidación","Mudar","Nerviosismo"]},"Pikachu":{"name":"Pikachu","stats":[35,55,40,50,50,90],"types":["Eléctrico"],"abilities":["Pararrayos","Electricidad Estática"]},"Raichu":{"name":"Raichu","stats":[60,90,55,90,80,110],"types":["Eléctrico"],"abilities":["Pararrayos","Electricidad Estática"]},"Raichu-de-Alola":{"name":"Raichu de Alola","stats":[60,85,50,95,85,110],"types":["Eléctrico","Psíquico"],"abilities":["Cola Surf"]},"Mega-Raichu-X":{"name":"Mega-Raichu X","stats":[60,135,95,90,95,110],"types":["Eléctrico"],"abilities":["Electrogénesis"]},"Mega-Raichu-Y":{"name":"Mega-Raichu Y","stats":[60,100,55,160,80,130],"types":["Eléctrico"],"abilities":["Indefenso"]},"Clefable":{"name":"Clefable","stats":[95,70,73,95,90,60],"types":["Hada"],"abilities":["Gran Encanto","Muro Mágico","Ignorante"]},"Mega-Clefable":{"name":"Mega-Clefable","stats":[95,80,93,135,110,70],"types":["Hada","Volador"],"abilities":["Espejo Mágico"]},"Ninetales":{"name":"Ninetales","stats":[73,76,75,81,100,100],"types":["Fuego"],"abilities":["Sequía","Absorbe Fuego"]},"Ninetales-de-Alola":{"name":"Ninetales de Alola","stats":[73,67,75,81,100,109],"types":["Hielo","Hada"],"abilities":["Manto Níveo","Nevada"]},"Wigglytuff":{"name":"Wigglytuff","stats":[140,70,45,85,50,45],"types":["Normal","Hada"],"abilities":["Tenacidad","Gran Encanto","Cacheo"]},"Vileplume":{"name":"Vileplume","stats":[75,80,85,110,90,50],"types":["Planta","Veneno"],"abilities":["Clorofila","Efecto Espora"]},"Vileplume-Hembra":{"name":"Vileplume (Hembra)","stats":[75,80,85,110,90,50],"types":["Planta","Veneno"],"abilities":["Clorofila","Efecto Espora"]},"Persian":{"name":"Persian","stats":[65,70,60,65,65,115],"types":["Normal"],"abilities":["Flexibilidad","Experto","Nerviosismo"]},"Persian-de-Alola":{"name":"Persian de Alola","stats":[65,60,60,75,65,115],"types":["Siniestro"],"abilities":["Pelaje Recio","Cobardía","Experto"]},"Arcanine":{"name":"Arcanine","stats":[90,110,80,100,80,95],"types":["Fuego"],"abilities":["Absorbe Fuego","Intimidación","Justiciero"]},"Arcanine-de-Hisui":{"name":"Arcanine de Hisui","stats":[95,115,80,95,80,90],"types":["Fuego","Roca"],"abilities":["Absorbe Fuego","Intimidación","Cabeza Roca"]},"Alakazam":{"name":"Alakazam","stats":[55,50,45,135,95,120],"types":["Psíquico"],"abilities":["Fuerza Mental","Muro Mágico","Sincronía"]},"Mega-Alakazam":{"name":"Mega-Alakazam","stats":[55,50,65,175,105,150],"types":["Psíquico"],"abilities":["Calco"]},"Machamp":{"name":"Machamp","stats":[90,130,80,65,85,55],"types":["Lucha"],"abilities":["Agallas","Indefenso","Impasible"]},"Victreebel":{"name":"Victreebel","stats":[80,105,65,100,70,70],"types":["Planta","Veneno"],"abilities":["Clorofila","Gula"]},"Mega-Victreebel":{"name":"Mega-Victreebel","stats":[80,125,85,135,95,70],"types":["Planta","Veneno"],"abilities":["Revés"]},"Slowbro":{"name":"Slowbro","stats":[95,75,110,100,80,30],"types":["Agua","Psíquico"],"abilities":["Despiste","Ritmo Propio","Regeneración"]},"Slowbro-de-Galar":{"name":"Slowbro de Galar","stats":[95,100,95,100,70,30],"types":["Veneno","Psíquico"],"abilities":["Ritmo Propio","Mano Rápida","Regeneración"]},"Mega-Slowbro":{"name":"Mega-Slowbro","stats":[95,75,180,130,80,30],"types":["Agua","Psíquico"],"abilities":["Caparazón"]},"Farfetchd":{"name":"Farfetch’d","stats":[52,90,55,58,62,60],"types":["Normal","Volador"],"abilities":["Competitivo","Fuerza Mental","Vista Lince"]},"Gengar":{"name":"Gengar","stats":[60,65,60,130,75,110],"types":["Fantasma","Veneno"],"abilities":["Cuerpo Maldito"]},"Mega-Gengar":{"name":"Mega-Gengar","stats":[60,65,80,170,95,130],"types":["Fantasma","Veneno"],"abilities":["Sombra Trampa"]},"Kangaskhan":{"name":"Kangaskhan","stats":[105,95,80,40,80,90],"types":["Normal"],"abilities":["Madrugar","Fuerza Mental","Intrépido"]},"Mega-Kangaskhan":{"name":"Mega-Kangaskhan","stats":[105,125,100,60,100,100],"types":["Normal"],"abilities":["Amor Filial"]},"Starmie":{"name":"Starmie","stats":[60,75,85,100,85,115],"types":["Agua","Psíquico"],"abilities":["Cálculo Final","Iluminación","Cura Natural"]},"Mega-Starmie":{"name":"Mega-Starmie","stats":[60,100,105,130,105,120],"types":["Agua","Psíquico"],"abilities":["Potencia"]},"Mr-Mime":{"name":"Mr. Mime","stats":[40,45,65,100,120,90],"types":["Psíquico","Hada"],"abilities":["Filtro","Insonorizar","Experto"]},"Pinsir":{"name":"Pinsir","stats":[65,125,100,55,70,85],"types":["Bicho"],"abilities":["Corte Fuerte","Rompemoldes","Autoestima"]},"Mega-Pinsir":{"name":"Mega-Pinsir","stats":[65,155,120,65,90,105],"types":["Bicho","Volador"],"abilities":["Piel Celeste"]},"Tauros":{"name":"Tauros","stats":[75,100,95,40,70,110],"types":["Normal"],"abilities":["Irascible","Intimidación","Potencia Bruta"]},"Tauros-de-Paldea-Raza-Combate":{"name":"Tauros de Paldea (Raza Combate)","stats":[75,110,105,30,70,100],"types":["Lucha"],"abilities":["Irascible","Rumia","Intimidación"]},"Tauros-de-Paldea-Raza-Ardiente":{"name":"Tauros de Paldea (Raza Ardiente)","stats":[75,110,105,30,70,100],"types":["Lucha","Fuego"],"abilities":["Irascible","Rumia","Intimidación"]},"Tauros-de-Paldea-Raza-Acuatica":{"name":"Tauros de Paldea (Raza Acuática)","stats":[75,110,105,30,70,100],"types":["Lucha","Agua"],"abilities":["Irascible","Rumia","Intimidación"]},"Gyarados":{"name":"Gyarados","stats":[95,125,79,60,100,81],"types":["Agua","Volador"],"abilities":["Intimidación","Autoestima"]},"Mega-Gyarados":{"name":"Mega-Gyarados","stats":[95,155,109,70,130,81],"types":["Agua","Siniestro"],"abilities":["Rompemoldes"]},"Ditto":{"name":"Ditto","stats":[48,48,48,48,48,48],"types":["Normal"],"abilities":["Impostor","Flexibilidad"]},"Vaporeon":{"name":"Vaporeon","stats":[130,65,60,110,95,65],"types":["Agua"],"abilities":["Hidratación","Absorbe Agua"]},"Jolteon":{"name":"Jolteon","stats":[65,65,60,110,95,130],"types":["Eléctrico"],"abilities":["Pies Rápidos","Absorbe Electricidad"]},"Flareon":{"name":"Flareon","stats":[65,130,60,95,110,65],"types":["Fuego"],"abilities":["Absorbe Fuego","Agallas"]},"Aerodactyl":{"name":"Aerodactyl","stats":[80,105,65,60,75,130],"types":["Roca","Volador"],"abilities":["Presión","Cabeza Roca","Nerviosismo"]},"Mega-Aerodactyl":{"name":"Mega-Aerodactyl","stats":[80,135,85,70,95,150],"types":["Roca","Volador"],"abilities":["Garra Dura"]},"Snorlax":{"name":"Snorlax","stats":[160,110,65,65,110,30],"types":["Normal"],"abilities":["Gula","Inmunidad","Sebo"]},"Dragonite":{"name":"Dragonite","stats":[91,134,95,100,100,80],"types":["Dragón","Volador"],"abilities":["Fuerza Mental","Multiescamas"]},"Mega-Dragonite":{"name":"Mega-Dragonite","stats":[91,124,115,145,125,100],"types":["Dragón","Volador"],"abilities":["Multiescamas"]},"Meganium":{"name":"Meganium","stats":[80,82,100,83,100,80],"types":["Planta"],"abilities":["Defensa Hoja","Espesura"]},"Mega-Meganium":{"name":"Mega-Meganium","stats":[80,92,115,143,115,80],"types":["Planta","Hada"],"abilities":["Megasolar"]},"Typhlosion":{"name":"Typhlosion","stats":[78,84,78,109,85,100],"types":["Fuego"],"abilities":["Mar Llamas","Absorbe Fuego"]},"Typhlosion-de-Hisui":{"name":"Typhlosion de Hisui","stats":[73,84,78,119,85,95],"types":["Fuego","Fantasma"],"abilities":["Mar Llamas","Cacheo"]},"Feraligatr":{"name":"Feraligatr","stats":[85,105,100,79,83,78],"types":["Agua"],"abilities":["Potencia Bruta","Torrente"]},"Mega-Feraligatr":{"name":"Mega-Feraligatr","stats":[85,160,125,89,93,78],"types":["Agua","Dragón"],"abilities":["Piel Dragontina"]},"Ariados":{"name":"Ariados","stats":[70,90,70,60,70,40],"types":["Bicho","Veneno"],"abilities":["Insomnio","Francotirador","Enjambre"]},"Ampharos":{"name":"Ampharos","stats":[90,75,85,115,90,55],"types":["Eléctrico"],"abilities":["Más","Electricidad Estática"]},"Mega-Ampharos":{"name":"Mega-Ampharos","stats":[90,95,105,165,110,45],"types":["Eléctrico","Dragón"],"abilities":["Rompemoldes"]},"Azumarill":{"name":"Azumarill","stats":[100,50,80,60,80,50],"types":["Agua","Hada"],"abilities":["Potencia","Herbívoro","Sebo"]},"Politoed":{"name":"Politoed","stats":[90,75,75,90,100,70],"types":["Agua"],"abilities":["Humedad","Llovizna","Absorbe Agua"]},"Espeon":{"name":"Espeon","stats":[65,65,60,130,95,110],"types":["Psíquico"],"abilities":["Espejo Mágico","Sincronía"]},"Umbreon":{"name":"Umbreon","stats":[95,65,110,60,130,65],"types":["Siniestro"],"abilities":["Fuerza Mental","Sincronía"]},"Slowking":{"name":"Slowking","stats":[95,75,80,100,110,30],"types":["Agua","Psíquico"],"abilities":["Despiste","Ritmo Propio","Regeneración"]},"Slowking-de-Galar":{"name":"Slowking de Galar","stats":[95,65,80,110,110,30],"types":["Veneno","Psíquico"],"abilities":["Medicina Extraña","Ritmo Propio","Regeneración"]},"Forretress":{"name":"Forretress","stats":[75,90,140,60,60,40],"types":["Bicho","Acero"],"abilities":["Funda","Robustez"]},"Steelix":{"name":"Steelix","stats":[75,85,200,55,65,30],"types":["Acero","Tierra"],"abilities":["Cabeza Roca","Potencia Bruta","Robustez"]},"Mega-Steelix":{"name":"Mega-Steelix","stats":[75,125,230,55,95,30],"types":["Acero","Tierra"],"abilities":["Poder Arena"]},"Qwilfish":{"name":"Qwilfish","stats":[65,95,85,55,55,85],"types":["Agua","Veneno"],"abilities":["Punto Tóxico","Nado Rápido","Intimidación"]},"Scizor":{"name":"Scizor","stats":[70,130,100,55,80,65],"types":["Bicho","Acero"],"abilities":["Metal Liviano","Enjambre","Experto"]},"Mega-Scizor":{"name":"Mega-Scizor","stats":[70,150,140,65,100,75],"types":["Bicho","Acero"],"abilities":["Experto"]},"Heracross":{"name":"Heracross","stats":[80,125,75,40,95,85],"types":["Bicho","Lucha"],"abilities":["Agallas","Autoestima","Enjambre"]},"Mega-Heracross":{"name":"Mega-Heracross","stats":[80,185,115,40,105,75],"types":["Bicho","Lucha"],"abilities":["Encadenado"]},"Skarmory":{"name":"Skarmory","stats":[65,80,140,40,70,70],"types":["Acero","Volador"],"abilities":["Vista Lince","Robustez","Armadura Frágil"]},"Mega-Skarmory":{"name":"Mega-Skarmory","stats":[65,140,110,40,100,110],"types":["Acero","Volador"],"abilities":["Acérrimo"]},"Houndoom":{"name":"Houndoom","stats":[75,90,50,110,80,95],"types":["Siniestro","Fuego"],"abilities":["Madrugar","Absorbe Fuego","Nerviosismo"]},"Mega-Houndoom":{"name":"Mega-Houndoom","stats":[75,90,90,140,90,115],"types":["Siniestro","Fuego"],"abilities":["Poder Solar"]},"Tyranitar":{"name":"Tyranitar","stats":[100,134,110,95,100,61],"types":["Roca","Siniestro"],"abilities":["Chorro Arena","Nerviosismo"]},"Mega-Tyranitar":{"name":"Mega-Tyranitar","stats":[100,164,150,95,120,71],"types":["Roca","Siniestro"],"abilities":["Chorro Arena"]},"Sceptile":{"name":"Sceptile","stats":[70,85,65,105,85,120],"types":["Planta"],"abilities":["Espesura","Liviano"]},"Mega-Sceptile":{"name":"Mega-Sceptile","stats":[70,110,75,145,85,145],"types":["Planta","Dragón"],"abilities":["Pararrayos"]},"Blaziken":{"name":"Blaziken","stats":[80,120,70,110,70,80],"types":["Fuego","Lucha"],"abilities":["Mar Llamas","Impulso"]},"Blaziken-Hembra":{"name":"Blaziken (Hembra)","stats":[80,120,70,110,70,80],"types":["Fuego","Lucha"],"abilities":["Mar Llamas","Impulso"]},"Mega-Blaziken":{"name":"Mega-Blaziken","stats":[80,160,80,130,80,100],"types":["Fuego","Lucha"],"abilities":["Impulso"]},"Swampert":{"name":"Swampert","stats":[100,110,90,85,90,60],"types":["Agua","Tierra"],"abilities":["Torrente","Humedad"]},"Mega-Swampert":{"name":"Mega-Swampert","stats":[100,150,110,95,110,70],"types":["Agua","Tierra"],"abilities":["Nado Rápido"]},"Pelipper":{"name":"Pelipper","stats":[60,50,100,95,70,65],"types":["Agua","Volador"],"abilities":["Llovizna","Vista Lince","Cura Lluvia"]},"Gardevoir":{"name":"Gardevoir","stats":[68,65,65,125,115,80],"types":["Psíquico","Hada"],"abilities":["Sincronía","Telepatía","Calco"]},"Mega-Gardevoir":{"name":"Mega-Gardevoir","stats":[68,85,65,165,135,100],"types":["Psíquico","Hada"],"abilities":["Piel Feérica"]},"Sableye":{"name":"Sableye","stats":[50,75,75,65,65,50],"types":["Siniestro","Fantasma"],"abilities":["Vista Lince","Bromista","Rezagado"]},"Mega-Sableye":{"name":"Mega-Sableye","stats":[50,85,125,85,115,20],"types":["Siniestro","Fantasma"],"abilities":["Espejo Mágico"]},"Mawile":{"name":"Mawile","stats":[50,85,85,55,55,50],"types":["Acero","Hada"],"abilities":["Corte Fuerte","Intimidación","Potencia Bruta"]},"Mega-Mawile":{"name":"Mega-Mawile","stats":[50,105,125,55,95,50],"types":["Acero","Hada"],"abilities":["Potencia"]},"Aggron":{"name":"Aggron","stats":[70,110,180,60,60,50],"types":["Acero","Roca"],"abilities":["Metal Pesado","Cabeza Roca","Robustez"]},"Mega-Aggron":{"name":"Mega-Aggron","stats":[70,140,230,60,80,50],"types":["Acero"],"abilities":["Filtro"]},"Medicham":{"name":"Medicham","stats":[60,60,75,60,75,80],"types":["Lucha","Psíquico"],"abilities":["Energía Pura","Telepatía"]},"Mega-Medicham":{"name":"Mega-Medicham","stats":[60,100,85,80,85,100],"types":["Lucha","Psíquico"],"abilities":["Energía Pura"]},"Manectric":{"name":"Manectric","stats":[70,75,60,105,60,105],"types":["Eléctrico"],"abilities":["Pararrayos","Menos","Electricidad Estática"]},"Mega-Manectric":{"name":"Mega-Manectric","stats":[70,75,80,135,80,135],"types":["Eléctrico"],"abilities":["Intimidación"]},"Swalot":{"name":"Swalot","stats":[100,73,83,73,83,55],"types":["Veneno"],"abilities":["Gula","Lodo Líquido","Viscosidad"]},"Sharpedo":{"name":"Sharpedo","stats":[70,120,40,95,40,95],"types":["Agua","Siniestro"],"abilities":["Piel Tosca","Impulso"]},"Mega-Sharpedo":{"name":"Mega-Sharpedo","stats":[70,140,70,110,65,105],"types":["Agua","Siniestro"],"abilities":["Mandíbula Fuerte"]},"Camerupt":{"name":"Camerupt","stats":[70,100,70,105,75,40],"types":["Fuego","Tierra"],"abilities":["Irascible","Escudo Magma","Roca Sólida"]},"Mega-Camerupt":{"name":"Mega-Camerupt","stats":[70,120,100,145,105,20],"types":["Fuego","Tierra"],"abilities":["Potencia Bruta"]},"Torkoal":{"name":"Torkoal","stats":[70,85,140,85,70,20],"types":["Fuego"],"abilities":["Sequía","Caparazón","Humo Blanco"]},"Grumpig":{"name":"Grumpig","stats":[80,45,65,90,110,80],"types":["Psíquico"],"abilities":["Sebo","Ritmo Propio","Gula"]},"Flygon":{"name":"Flygon","stats":[80,100,80,80,80,100],"types":["Tierra","Dragón"],"abilities":["Levitación"]},"Altaria":{"name":"Altaria","stats":[75,70,90,70,105,80],"types":["Dragón","Volador"],"abilities":["Aclimatación","Cura Natural"]},"Mega-Altaria":{"name":"Mega-Altaria","stats":[75,110,110,110,105,80],"types":["Dragón","Hada"],"abilities":["Piel Feérica"]},"Zangoose":{"name":"Zangoose","stats":[73,115,60,60,60,90],"types":["Normal"],"abilities":["Inmunidad","Ímpetu Tóxico"]},"Seviper":{"name":"Seviper","stats":[73,100,60,100,60,65],"types":["Veneno"],"abilities":["Mudar","Allanamiento"]},"Milotic":{"name":"Milotic","stats":[95,60,79,100,125,81],"types":["Agua"],"abilities":["Tenacidad","Gran Encanto","Escama Especial"]},"Castform":{"name":"Castform","stats":[70,70,70,70,70,70],"types":["Normal"],"abilities":["Predicción"]},"Kecleon":{"name":"Kecleon","stats":[60,90,70,60,120,40],"types":["Normal"],"abilities":["Cambio Color","Mutatipo"]},"Banette":{"name":"Banette","stats":[64,115,65,83,63,65],"types":["Fantasma"],"abilities":["Cuerpo Maldito","Cacheo","Insomnio"]},"Mega-Banette":{"name":"Mega-Banette","stats":[64,165,75,93,83,75],"types":["Fantasma"],"abilities":["Bromista"]},"Chimecho":{"name":"Chimecho","stats":[75,50,80,95,90,65],"types":["Psíquico"],"abilities":["Levitación"]},"Mega-Chimecho":{"name":"Mega-Chimecho","stats":[75,50,110,135,120,65],"types":["Psíquico","Acero"],"abilities":["Levitación"]},"Absol":{"name":"Absol","stats":[65,130,60,75,60,75],"types":["Siniestro"],"abilities":["Justiciero","Presión","Afortunado"]},"Mega-Absol":{"name":"Mega-Absol","stats":[65,150,60,115,60,115],"types":["Siniestro"],"abilities":["Espejo Mágico"]},"Mega-Absol-Z":{"name":"Mega-Absol Z","stats":[65,154,60,75,60,151],"types":["Siniestro","Fantasma"],"abilities":["Cortante"]},"Glalie":{"name":"Glalie","stats":[80,80,80,80,80,80],"types":["Hielo"],"abilities":["Gélido","Fuerza Mental","Veleta"]},"Mega-Glalie":{"name":"Mega-Glalie","stats":[80,120,80,120,80,100],"types":["Hielo"],"abilities":["Piel Helada"]},"Salamence":{"name":"Salamence","stats":[95,135,80,110,80,100],"types":["Dragón","Volador"],"abilities":["Intimidación","Autoestima"]},"Mega-Salamence":{"name":"Mega-Salamence","stats":[95,145,130,120,90,120],"types":["Dragón","Volador"],"abilities":["Piel Celeste"]},"Metagross":{"name":"Metagross","stats":[80,135,130,95,90,70],"types":["Acero","Psíquico"],"abilities":["Cuerpo Puro","Metal Liviano"]},"Mega-Metagross":{"name":"Mega-Metagross","stats":[80,145,150,105,110,110],"types":["Acero","Psíquico"],"abilities":["Garra Dura"]},"Regirock":{"name":"Regirock","stats":[80,100,200,50,100,50],"types":["Roca"],"abilities":["Cuerpo Puro","Robustez"]},"Regice":{"name":"Regice","stats":[80,50,100,100,200,50],"types":["Hielo"],"abilities":["Cuerpo Puro","Gélido"]},"Registeel":{"name":"Registeel","stats":[80,75,150,75,150,50],"types":["Acero"],"abilities":["Cuerpo Puro","Metal Liviano"]},"Latias":{"name":"Latias","stats":[80,80,90,110,130,110],"types":["Dragón","Psíquico"],"abilities":["Levitación"]},"Mega-Latias":{"name":"Mega-Latias","stats":[80,100,120,140,150,110],"types":["Dragón","Psíquico"],"abilities":["Levitación"]},"Latios":{"name":"Latios","stats":[80,90,80,130,110,110],"types":["Dragón","Psíquico"],"abilities":["Levitación"]},"Mega-Latios":{"name":"Mega-Latios","stats":[80,130,100,160,120,110],"types":["Dragón","Psíquico"],"abilities":["Levitación"]},"Torterra":{"name":"Torterra","stats":[95,109,105,75,85,56],"types":["Planta","Tierra"],"abilities":["Espesura","Caparazón"]},"Infernape":{"name":"Infernape","stats":[76,104,71,104,71,108],"types":["Fuego","Lucha"],"abilities":["Mar Llamas","Puño Férreo"]},"Empoleon":{"name":"Empoleon","stats":[84,86,88,111,101,60],"types":["Agua","Acero"],"abilities":["Torrente","Tenacidad"]},"Staraptor":{"name":"Staraptor","stats":[85,120,70,50,60,100],"types":["Normal","Volador"],"abilities":["Intimidación","Audaz"]},"Staraptor-Hembra":{"name":"Staraptor (Hembra)","stats":[85,120,70,50,60,100],"types":["Normal","Volador"],"abilities":["Intimidación","Audaz"]},"Mega-Staraptor":{"name":"Mega-Staraptor","stats":[85,140,100,60,90,110],"types":["Lucha","Volador"],"abilities":["Respondón"]},"Luxray":{"name":"Luxray","stats":[80,120,79,95,79,70],"types":["Eléctrico"],"abilities":["Agallas","Intimidación","Rivalidad"]},"Roserade":{"name":"Roserade","stats":[60,70,65,125,105,90],"types":["Planta","Veneno"],"abilities":["Cura Natural","Punto Tóxico","Experto"]},"Rampardos":{"name":"Rampardos","stats":[97,165,60,65,50,58],"types":["Roca"],"abilities":["Rompemoldes","Potencia Bruta"]},"Bastiodon":{"name":"Bastiodon","stats":[60,52,168,47,138,30],"types":["Roca","Acero"],"abilities":["Insonorizar","Robustez"]},"Lopunny":{"name":"Lopunny","stats":[65,76,84,54,96,105],"types":["Normal"],"abilities":["Gran Encanto","Zoquete","Flexibilidad"]},"Mega-Lopunny":{"name":"Mega-Lopunny","stats":[65,136,94,54,96,135],"types":["Normal","Lucha"],"abilities":["Intrépido"]},"Spiritomb":{"name":"Spiritomb","stats":[50,92,108,92,108,35],"types":["Fantasma","Siniestro"],"abilities":["Allanamiento","Presión"]},"Garchomp":{"name":"Garchomp","stats":[108,130,95,80,85,102],"types":["Dragón","Tierra"],"abilities":["Piel Tosca","Velo Arena"]},"Mega-Garchomp":{"name":"Mega-Garchomp","stats":[108,170,115,120,95,92],"types":["Dragón","Tierra"],"abilities":["Poder Arena"]},"Mega-Garchomp-Z":{"name":"Mega-Garchomp Z","stats":[108,130,85,141,85,151],"types":["Dragón"],"abilities":["Levitación"]},"Lucario":{"name":"Lucario","stats":[70,110,70,115,70,90],"types":["Lucha","Acero"],"abilities":["Fuerza Mental","Justiciero","Impasible"]},"Mega-Lucario":{"name":"Mega-Lucario","stats":[70,145,88,140,70,112],"types":["Lucha","Acero"],"abilities":["Adaptable"]},"Mega-Lucario-Z":{"name":"Mega-Lucario Z","stats":[70,100,70,164,70,151],"types":["Lucha","Acero"],"abilities":["Aura Guard"]},"Hippowdon":{"name":"Hippowdon","stats":[108,112,118,68,72,47],"types":["Tierra"],"abilities":["Poder Arena","Chorro Arena"]},"Toxicroak":{"name":"Toxicroak","stats":[83,106,65,86,65,85],"types":["Veneno","Lucha"],"abilities":["Anticipación","Piel Seca","Toque Tóxico"]},"Abomasnow":{"name":"Abomasnow","stats":[90,92,75,92,85,60],"types":["Planta","Hielo"],"abilities":["Nevada","Insonorizar"]},"Mega-Abomasnow":{"name":"Mega-Abomasnow","stats":[90,132,105,132,105,30],"types":["Planta","Hielo"],"abilities":["Nevada"]},"Weavile":{"name":"Weavile","stats":[70,120,65,45,85,125],"types":["Siniestro","Hielo"],"abilities":["Hurto","Presión"]},"Rhyperior":{"name":"Rhyperior","stats":[115,140,130,55,55,40],"types":["Tierra","Roca"],"abilities":["Pararrayos","Audaz","Roca Sólida"]},"Leafeon":{"name":"Leafeon","stats":[65,110,130,60,65,95],"types":["Planta"],"abilities":["Clorofila","Defensa Hoja"]},"Glaceon":{"name":"Glaceon","stats":[65,60,110,130,95,65],"types":["Hielo"],"abilities":["Gélido","Manto Níveo"]},"Gliscor":{"name":"Gliscor","stats":[75,95,125,45,75,95],"types":["Tierra","Volador"],"abilities":["Corte Fuerte","Antídoto","Velo Arena"]},"Mamoswine":{"name":"Mamoswine","stats":[110,130,80,70,60,80],"types":["Hielo","Tierra"],"abilities":["Despiste","Manto Níveo","Sebo"]},"Porygon-Z":{"name":"Porygon-Z","stats":[85,80,70,135,75,90],"types":["Normal"],"abilities":["Adaptable","Descarga","Cálculo Final"]},"Gallade":{"name":"Gallade","stats":[68,125,65,65,115,80],"types":["Psíquico","Lucha"],"abilities":["Justiciero","Cortante","Impasible"]},"Mega-Gallade":{"name":"Mega-Gallade","stats":[68,165,95,65,115,110],"types":["Psíquico","Lucha"],"abilities":["Fuerza Mental"]},"Froslass":{"name":"Froslass","stats":[70,80,70,80,70,110],"types":["Hielo","Fantasma"],"abilities":["Cuerpo Maldito","Manto Níveo"]},"Mega-Froslass":{"name":"Mega-Froslass","stats":[70,80,70,140,100,120],"types":["Hielo","Fantasma"],"abilities":["Nevada"]},"Rotom":{"name":"Rotom","stats":[50,50,77,95,77,91],"types":["Eléctrico","Fantasma"],"abilities":["Levitación"]},"Rotom-Calor":{"name":"Rotom Calor","stats":[50,65,107,105,107,86],"types":["Eléctrico","Fuego"],"abilities":["Levitación"]},"Rotom-Lavado":{"name":"Rotom Lavado","stats":[50,65,107,105,107,86],"types":["Eléctrico","Agua"],"abilities":["Levitación"]},"Rotom-Frio":{"name":"Rotom Frío","stats":[50,65,107,105,107,86],"types":["Eléctrico","Hielo"],"abilities":["Levitación"]},"Rotom-Ventilador":{"name":"Rotom Ventilador","stats":[50,65,107,105,107,86],"types":["Eléctrico","Volador"],"abilities":["Levitación"]},"Rotom-Corte":{"name":"Rotom Corte","stats":[50,65,107,105,107,86],"types":["Eléctrico","Planta"],"abilities":["Levitación"]},"Heatran":{"name":"Heatran","stats":[91,90,106,130,106,77],"types":["Fuego","Acero"],"abilities":["Cuerpo Llama","Absorbe Fuego"]},"Mega-Heatran":{"name":"Mega-Heatran","stats":[91,120,106,175,141,67],"types":["Fuego","Acero"],"abilities":["Hidrorrefuerzo"]},"Regigigas":{"name":"Regigigas","stats":[110,160,110,80,110,100],"types":["Normal"],"abilities":["Inicio Lento"]},"Serperior":{"name":"Serperior","stats":[75,75,95,75,95,113],"types":["Planta"],"abilities":["Respondón","Espesura"]},"Emboar":{"name":"Emboar","stats":[110,123,65,100,65,65],"types":["Fuego","Lucha"],"abilities":["Mar Llamas","Audaz"]},"Mega-Emboar":{"name":"Mega-Emboar","stats":[110,148,75,110,110,75],"types":["Fuego","Lucha"],"abilities":["Rompemoldes"]},"Samurott":{"name":"Samurott","stats":[95,100,85,108,70,70],"types":["Agua"],"abilities":["Caparazón","Torrente"]},"Samurott-de-Hisui":{"name":"Samurott de Hisui","stats":[90,108,80,100,65,85],"types":["Agua","Siniestro"],"abilities":["Cortante","Torrente"]},"Watchog":{"name":"Watchog","stats":[60,85,69,60,69,77],"types":["Normal"],"abilities":["Cálculo Final","Iluminación","Vista Lince"]},"Liepard":{"name":"Liepard","stats":[64,88,50,88,50,106],"types":["Siniestro"],"abilities":["Flexibilidad","Bromista","Liviano"]},"Simisage":{"name":"Simisage","stats":[75,98,63,98,63,101],"types":["Planta"],"abilities":["Gula","Espesura"]},"Simisear":{"name":"Simisear","stats":[75,98,63,98,63,101],"types":["Fuego"],"abilities":["Mar Llamas","Gula"]},"Simipour":{"name":"Simipour","stats":[75,98,63,98,63,101],"types":["Agua"],"abilities":["Gula","Torrente"]},"Musharna":{"name":"Musharna","stats":[116,55,85,107,95,29],"types":["Psíquico"],"abilities":["Alerta","Sincronía","Telepatía"]},"Excadrill":{"name":"Excadrill","stats":[110,135,60,50,65,88],"types":["Tierra","Acero"],"abilities":["Rompemoldes","Poder Arena","Ímpetu Arena"]},"Mega-Excadrill":{"name":"Mega-Excadrill","stats":[110,165,100,65,65,103],"types":["Tierra","Acero"],"abilities":["Turbotaladro"]},"Audino":{"name":"Audino","stats":[103,60,86,60,86,50],"types":["Normal"],"abilities":["Alma Cura","Zoquete","Regeneración"]},"Mega-Audino":{"name":"Mega-Audino","stats":[103,60,126,80,126,50],"types":["Normal","Hada"],"abilities":["Alma Cura"]},"Conkeldurr":{"name":"Conkeldurr","stats":[105,140,95,55,65,45],"types":["Lucha"],"abilities":["Agallas","Puño Férreo","Potencia Bruta"]},"Scolipede":{"name":"Scolipede","stats":[60,100,89,55,69,112],"types":["Bicho","Veneno"],"abilities":["Punto Tóxico","Enjambre","Impulso"]},"Mega-Scolipede":{"name":"Mega-Scolipede","stats":[60,140,149,75,99,62],"types":["Bicho","Veneno"],"abilities":["Caparazón"]},"Whimsicott":{"name":"Whimsicott","stats":[60,67,85,77,75,116],"types":["Planta","Hada"],"abilities":["Clorofila","Allanamiento","Bromista"]},"Krookodile":{"name":"Krookodile","stats":[95,117,80,65,70,92],"types":["Tierra","Siniestro"],"abilities":["Irascible","Intimidación","Autoestima"]},"Scrafty":{"name":"Scrafty","stats":[65,90,115,45,115,58],"types":["Siniestro","Lucha"],"abilities":["Mudar","Autoestima","Intimidación"]},"Mega-Scrafty":{"name":"Mega-Scrafty","stats":[65,130,135,55,135,68],"types":["Siniestro","Lucha"],"abilities":["Intimidación"]},"Cofagrigus":{"name":"Cofagrigus","stats":[58,50,145,95,105,30],"types":["Fantasma"],"abilities":["Momia"]},"Garbodor":{"name":"Garbodor","stats":[80,95,82,60,82,75],"types":["Veneno"],"abilities":["Detonación","Hedor","Armadura Frágil"]},"Zoroark":{"name":"Zoroark","stats":[60,105,60,120,60,105],"types":["Siniestro"],"abilities":["Ilusión"]},"Zoroark-de-Hisui":{"name":"Zoroark de Hisui","stats":[55,100,60,125,60,110],"types":["Normal","Fantasma"],"abilities":["Ilusión"]},"Reuniclus":{"name":"Reuniclus","stats":[110,65,75,125,85,30],"types":["Psíquico"],"abilities":["Muro Mágico","Funda","Regeneración"]},"Vanilluxe":{"name":"Vanilluxe","stats":[71,95,85,110,95,79],"types":["Hielo"],"abilities":["Gélido","Nevada","Armadura Frágil"]},"Emolga":{"name":"Emolga","stats":[55,75,60,75,60,103],"types":["Eléctrico","Volador"],"abilities":["Electromotor","Electricidad Estática"]},"Eelektross":{"name":"Eelektross","stats":[85,115,80,105,80,50],"types":["Eléctrico"],"abilities":["Levitación"]},"Mega-Eelektross":{"name":"Mega-Eelektross","stats":[85,145,80,135,90,80],"types":["Eléctrico"],"abilities":["Impulso Anguila"]},"Chandelure":{"name":"Chandelure","stats":[60,55,90,145,90,80],"types":["Fantasma","Fuego"],"abilities":["Cuerpo Llama","Absorbe Fuego","Allanamiento"]},"Mega-Chandelure":{"name":"Mega-Chandelure","stats":[60,75,110,175,110,90],"types":["Fantasma","Fuego"],"abilities":["Allanamiento"]},"Beartic":{"name":"Beartic","stats":[95,130,80,70,80,50],"types":["Hielo"],"abilities":["Quitanieves","Manto Níveo","Nado Rápido"]},"Cryogonal":{"name":"Cryogonal","stats":[80,50,50,95,135,105],"types":["Hielo"],"abilities":["Levitación"]},"Stunfisk":{"name":"Stunfisk","stats":[109,66,84,81,99,32],"types":["Tierra","Eléctrico"],"abilities":["Flexibilidad","Velo Arena","Electricidad Estática"]},"Stunfisk-de-Galar":{"name":"Stunfisk de Galar","stats":[109,81,99,66,84,32],"types":["Tierra","Acero"],"abilities":["Mimetismo"]},"Golurk":{"name":"Golurk","stats":[89,124,80,55,80,55],"types":["Tierra","Fantasma"],"abilities":["Puño Férreo","Zoquete","Indefenso"]},"Mega-Golurk":{"name":"Mega-Golurk","stats":[89,159,105,70,105,55],"types":["Tierra","Fantasma"],"abilities":["Puño Invisible"]},"Hydreigon":{"name":"Hydreigon","stats":[92,105,90,125,90,98],"types":["Siniestro","Dragón"],"abilities":["Levitación"]},"Volcarona":{"name":"Volcarona","stats":[85,60,65,135,105,100],"types":["Bicho","Fuego"],"abilities":["Cuerpo Llama","Enjambre"]},"Cobalion":{"name":"Cobalion","stats":[91,90,129,90,72,108],"types":["Acero","Lucha"],"abilities":["Justiciero"]},"Terrakion":{"name":"Terrakion","stats":[91,129,90,72,90,108],"types":["Roca","Lucha"],"abilities":["Justiciero"]},"Virizion":{"name":"Virizion","stats":[91,90,72,90,129,108],"types":["Planta","Lucha"],"abilities":["Justiciero"]},"Chesnaught":{"name":"Chesnaught","stats":[88,107,122,74,75,64],"types":["Planta","Lucha"],"abilities":["Antibalas","Espesura"]},"Mega-Chesnaught":{"name":"Mega-Chesnaught","stats":[88,137,172,74,115,44],"types":["Planta","Lucha"],"abilities":["Antibalas"]},"Delphox":{"name":"Delphox","stats":[75,69,72,114,100,104],"types":["Fuego","Psíquico"],"abilities":["Mar Llamas","Prestidigitador"]},"Mega-Delphox":{"name":"Mega-Delphox","stats":[75,69,72,159,125,134],"types":["Fuego","Psíquico"],"abilities":["Levitación"]},"Greninja":{"name":"Greninja","stats":[72,95,67,103,71,122],"types":["Agua","Siniestro"],"abilities":["Mutatipo","Torrente"]},"Greninja-Fuerte-Afecto":{"name":"Greninja (Fuerte Afecto)","stats":[72,95,67,103,71,122],"types":["Agua","Siniestro"],"abilities":["Fuerte Afecto"]},"Mega-Greninja":{"name":"Mega-Greninja","stats":[72,125,77,133,81,142],"types":["Agua","Siniestro"],"abilities":["Mutatipo"]},"Diggersby":{"name":"Diggersby","stats":[85,56,77,50,77,78],"types":["Normal","Tierra"],"abilities":["Carrillo","Potencia","Recogida"]},"Talonflame":{"name":"Talonflame","stats":[78,81,71,74,69,126],"types":["Fuego","Volador"],"abilities":["Cuerpo Llama","Alas Vendaval"]},"Vivillon":{"name":"Vivillon","stats":[80,52,50,90,50,89],"types":["Bicho","Volador"],"abilities":["Ojo Compuesto","Compiescolta","Polvo Escudo"]},"Pyroar":{"name":"Pyroar","stats":[86,68,72,109,66,106],"types":["Fuego","Normal"],"abilities":["Rivalidad","Nerviosismo","Autoestima"]},"Pyroar-Hembra":{"name":"Pyroar (Hembra)","stats":[86,68,72,109,66,106],"types":["Fuego","Normal"],"abilities":["Rivalidad","Nerviosismo","Autoestima"]},"Mega-Pyroar":{"name":"Mega-Pyroar","stats":[86,88,92,129,86,126],"types":["Fuego","Normal"],"abilities":["Crin de Fuego"]},"Floette":{"name":"Floette","stats":[74,65,67,125,128,92],"types":["Hada"],"abilities":["Velo Flor","Simbiosis"]},"Mega-Floette":{"name":"Mega-Floette","stats":[74,85,87,155,148,102],"types":["Hada"],"abilities":["Aura Feérica"]},"Florges":{"name":"Florges","stats":[78,65,68,112,154,75],"types":["Hada"],"abilities":["Velo Flor","Simbiosis"]},"Gogoat":{"name":"Gogoat","stats":[123,100,62,97,81,68],"types":["Planta"],"abilities":["Manto Frondoso","Herbívoro"]},"Pangoro":{"name":"Pangoro","stats":[95,124,78,69,71,58],"types":["Lucha","Siniestro"],"abilities":["Puño Férreo","Rompemoldes","Intrépido"]},"Furfrou":{"name":"Furfrou","stats":[75,80,60,65,90,102],"types":["Normal"],"abilities":["Pelaje Recio"]},"Meowstic-Macho":{"name":"Meowstic (Macho)","stats":[74,48,76,83,81,104],"types":["Psíquico"],"abilities":["Allanamiento","Vista Lince","Bromista"]},"Meowstic-Hembra":{"name":"Meowstic (Hembra)","stats":[74,48,76,83,81,104],"types":["Psíquico"],"abilities":["Tenacidad","Allanamiento","Vista Lince"]},"Mega-Meowstic":{"name":"Mega-Meowstic","stats":[74,48,76,143,101,124],"types":["Psíquico"],"abilities":["Calco"]},"Aegislash-Forma-Escudo":{"name":"Aegislash (Forma Escudo)","stats":[60,50,140,50,140,60],"types":["Acero","Fantasma"],"abilities":["Cambio Táctico"]},"Aegislash-Forma-Filo":{"name":"Aegislash (Forma Filo)","stats":[60,140,50,140,50,60],"types":["Acero","Fantasma"],"abilities":["Cambio Táctico"]},"Aromatisse":{"name":"Aromatisse","stats":[101,72,72,99,89,29],"types":["Hada"],"abilities":["Velo Aroma","Alma Cura"]},"Slurpuff":{"name":"Slurpuff","stats":[82,80,86,85,75,72],"types":["Hada"],"abilities":["Velo Dulce","Liviano"]},"Malamar":{"name":"Malamar","stats":[86,92,88,68,75,73],"types":["Siniestro","Psíquico"],"abilities":["Respondón","Ventosas","Allanamiento"]},"Mega-Malamar":{"name":"Mega-Malamar","stats":[86,102,88,98,120,88],"types":["Siniestro","Psíquico"],"abilities":["Respondón"]},"Barbaracle":{"name":"Barbaracle","stats":[72,105,115,54,86,68],"types":["Roca","Agua"],"abilities":["Garra Dura","Francotirador","Hurto"]},"Mega-Barbaracle":{"name":"Mega-Barbaracle","stats":[72,140,130,64,106,88],"types":["Roca","Lucha"],"abilities":["Garra Dura"]},"Dragalge":{"name":"Dragalge","stats":[65,75,90,97,123,44],"types":["Veneno","Dragón"],"abilities":["Punto Tóxico","Toque Tóxico","Adaptable"]},"Mega-Dragalge":{"name":"Mega-Dragalge","stats":[65,85,105,132,163,44],"types":["Veneno","Dragón"],"abilities":["Regeneración"]},"Clawitzer":{"name":"Clawitzer","stats":[71,73,88,120,89,59],"types":["Agua"],"abilities":["Megadisparador"]},"Heliolisk":{"name":"Heliolisk","stats":[62,55,52,109,94,109],"types":["Eléctrico","Normal"],"abilities":["Piel Seca","Velo Arena","Poder Solar"]},"Tyrantrum":{"name":"Tyrantrum","stats":[82,121,119,69,59,71],"types":["Roca","Dragón"],"abilities":["Cabeza Roca","Mandíbula Fuerte"]},"Aurorus":{"name":"Aurorus","stats":[123,77,72,99,92,58],"types":["Roca","Hielo"],"abilities":["Piel Helada","Nevada"]},"Sylveon":{"name":"Sylveon","stats":[95,65,65,110,130,60],"types":["Hada"],"abilities":["Gran Encanto","Piel Feérica"]},"Hawlucha":{"name":"Hawlucha","stats":[78,92,75,74,63,118],"types":["Lucha","Volador"],"abilities":["Flexibilidad","Rompemoldes","Liviano"]},"Mega-Hawlucha":{"name":"Mega-Hawlucha","stats":[78,137,100,74,93,118],"types":["Lucha","Volador"],"abilities":["Indefenso"]},"Dedenne":{"name":"Dedenne","stats":[67,58,57,81,67,101],"types":["Eléctrico","Hada"],"abilities":["Carrillo","Recogida","Más"]},"Goodra":{"name":"Goodra","stats":[90,100,70,110,150,80],"types":["Dragón"],"abilities":["Baba","Hidratación","Herbívoro"]},"Goodra-de-Hisui":{"name":"Goodra de Hisui","stats":[80,100,100,110,150,60],"types":["Acero","Dragón"],"abilities":["Herbívoro","Caparazón","Baba"]},"Klefki":{"name":"Klefki","stats":[57,80,91,80,87,75],"types":["Acero","Hada"],"abilities":["Prestidigitador","Bromista"]},"Trevenant":{"name":"Trevenant","stats":[85,110,76,65,82,56],"types":["Fantasma","Planta"],"abilities":["Cacheo","Cosecha","Cura Natural"]},"Gourgeist-Tamano-Pequeno":{"name":"Gourgeist (Tamaño Pequeño)","stats":[55,85,122,58,75,99],"types":["Fantasma","Planta"],"abilities":["Cacheo","Insomnio","Recogida"]},"Gourgeist-Tamano-Normal":{"name":"Gourgeist (Tamaño Normal)","stats":[65,90,122,58,75,84],"types":["Fantasma","Planta"],"abilities":["Cacheo","Insomnio","Recogida"]},"Gourgeist-Tamano-Grande":{"name":"Gourgeist (Tamaño Grande)","stats":[75,95,122,58,75,69],"types":["Fantasma","Planta"],"abilities":["Cacheo","Insomnio","Recogida"]},"Gourgeist-Tamano-Extragrande":{"name":"Gourgeist (Tamaño Extragrande)","stats":[85,100,122,58,75,54],"types":["Fantasma","Planta"],"abilities":["Cacheo","Insomnio","Recogida"]},"Avalugg":{"name":"Avalugg","stats":[95,117,184,44,46,28],"types":["Hielo"],"abilities":["Gélido","Ritmo Propio","Robustez"]},"Avalugg-de-Hisui":{"name":"Avalugg de Hisui","stats":[95,127,184,34,36,38],"types":["Hielo","Roca"],"abilities":["Gélido","Mandíbula Fuerte","Robustez"]},"Noivern":{"name":"Noivern","stats":[85,70,80,97,80,123],"types":["Volador","Dragón"],"abilities":["Cacheo","Allanamiento","Telepatía"]},"Decidueye":{"name":"Decidueye","stats":[78,107,75,100,100,70],"types":["Planta","Fantasma"],"abilities":["Remoto","Espesura"]},"Decidueye-de-Hisui":{"name":"Decidueye de Hisui","stats":[88,112,80,95,95,60],"types":["Planta","Lucha"],"abilities":["Espesura","Intrépido"]},"Incineroar":{"name":"Incineroar","stats":[95,115,90,80,90,60],"types":["Fuego","Siniestro"],"abilities":["Mar Llamas","Intimidación"]},"Primarina":{"name":"Primarina","stats":[80,74,74,126,116,60],"types":["Agua","Hada"],"abilities":["Voz Fluida","Torrente"]},"Toucannon":{"name":"Toucannon","stats":[80,120,75,75,75,60],"types":["Normal","Volador"],"abilities":["Vista Lince","Potencia Bruta","Encadenado"]},"Crabominable":{"name":"Crabominable","stats":[97,132,77,62,67,43],"types":["Lucha","Hielo"],"abilities":["Irascible","Corte Fuerte","Puño Férreo"]},"Mega-Crabominable":{"name":"Mega-Crabominable","stats":[97,157,122,62,107,33],"types":["Lucha","Hielo"],"abilities":["Puño Férreo"]},"Lycanroc":{"name":"Lycanroc","stats":[75,115,65,55,65,112],"types":["Roca"],"abilities":["Vista Lince","Ímpetu Arena","Impasible"]},"Lycanroc-Forma-Nocturna":{"name":"Lycanroc (Forma Nocturna)","stats":[85,115,75,55,75,82],"types":["Roca"],"abilities":["Vista Lince","Indefenso","Espíritu Vital"]},"Lycanroc-Forma-Crepuscular":{"name":"Lycanroc (Forma Crepuscular)","stats":[75,117,65,55,65,110],"types":["Roca"],"abilities":["Garra Dura"]},"Toxapex":{"name":"Toxapex","stats":[50,63,152,53,142,35],"types":["Veneno","Agua"],"abilities":["Flexibilidad","Ensañamiento","Regeneración"]},"Mudsdale":{"name":"Mudsdale","stats":[100,125,100,55,85,35],"types":["Tierra"],"abilities":["Fuerza Mental","Ritmo Propio","Firmeza"]},"Araquanid":{"name":"Araquanid","stats":[68,70,92,50,132,42],"types":["Agua","Bicho"],"abilities":["Absorbe Agua","Pompa"]},"Salazzle":{"name":"Salazzle","stats":[68,64,60,111,60,117],"types":["Veneno","Fuego"],"abilities":["Corrosión","Despiste"]},"Tsareena":{"name":"Tsareena","stats":[72,120,98,50,98,72],"types":["Planta"],"abilities":["Defensa Hoja","Regia Presencia","Velo Dulce"]},"Oranguru":{"name":"Oranguru","stats":[90,60,80,90,110,60],"types":["Normal","Psíquico"],"abilities":["Fuerza Mental","Simbiosis","Telepatía"]},"Passimian":{"name":"Passimian","stats":[100,120,90,40,60,80],"types":["Lucha"],"abilities":["Competitivo","Receptor"]},"Golisopod":{"name":"Golisopod","stats":[75,125,140,60,90,40],"types":["Bicho","Agua"],"abilities":["Retirada"]},"Mega-Golisopod":{"name":"Mega-Golisopod","stats":[75,150,175,70,120,40],"types":["Bicho","Acero"],"abilities":["Garra Dura"]},"Mimikyu":{"name":"Mimikyu","stats":[55,90,80,50,105,96],"types":["Fantasma","Hada"],"abilities":["Disfraz"]},"Drampa":{"name":"Drampa","stats":[78,60,85,135,91,36],"types":["Normal","Dragón"],"abilities":["Cólera","Aclimatación","Herbívoro"]},"Mega-Drampa":{"name":"Mega-Drampa","stats":[78,85,110,160,116,36],"types":["Normal","Dragón"],"abilities":["Cólera"]},"Kommo-o":{"name":"Kommo-o","stats":[75,110,125,100,105,85],"types":["Dragón","Lucha"],"abilities":["Antibalas","Funda","Insonorizar"]},"Rillaboom":{"name":"Rillaboom","stats":[100,125,90,60,70,85],"types":["Planta"],"abilities":["Espesura","Herbogénesis"]},"Cinderace":{"name":"Cinderace","stats":[80,116,75,65,75,119],"types":["Fuego"],"abilities":["Mar Llamas","Líbero"]},"Inteleon":{"name":"Inteleon","stats":[70,85,65,125,65,120],"types":["Agua"],"abilities":["Francotirador","Torrente"]},"Corviknight":{"name":"Corviknight","stats":[98,87,105,53,85,67],"types":["Volador","Acero"],"abilities":["Coraza Reflejo","Presión","Nerviosismo"]},"Thievul":{"name":"Thievul","stats":[70,58,58,87,92,90],"types":["Siniestro"],"abilities":["Fuga","Vigilante","Liviano"]},"Flapple":{"name":"Flapple","stats":[70,110,80,95,60,70],"types":["Planta","Dragón"],"abilities":["Gula","Entusiasmo","Maduración"]},"Appletun":{"name":"Appletun","stats":[110,85,80,100,80,30],"types":["Planta","Dragón"],"abilities":["Gula","Maduración","Sebo"]},"Sandaconda":{"name":"Sandaconda","stats":[72,107,125,65,70,71],"types":["Tierra"],"abilities":["Expulsarena","Velo Arena","Mudar"]},"Toxtricity-Forma-Aguda":{"name":"Toxtricity (Forma Aguda)","stats":[75,98,70,114,70,75],"types":["Eléctrico","Veneno"],"abilities":["Más","Punk Rock","Experto"]},"Toxtricity-Forma-Grave":{"name":"Toxtricity (Forma Grave)","stats":[75,98,70,114,70,75],"types":["Eléctrico","Veneno"],"abilities":["Menos","Punk Rock","Experto"]},"Grapploct":{"name":"Grapploct","stats":[80,118,90,70,80,42],"types":["Lucha"],"abilities":["Flexibilidad","Experto"]},"Polteageist":{"name":"Polteageist","stats":[60,65,65,134,114,70],"types":["Fantasma"],"abilities":["Cuerpo Maldito","Armadura Frágil"]},"Hatterene":{"name":"Hatterene","stats":[57,90,95,136,103,29],"types":["Psíquico","Hada"],"abilities":["Anticipación","Alma Cura","Espejo Mágico"]},"Grimmsnarl":{"name":"Grimmsnarl","stats":[95,120,65,95,75,60],"types":["Siniestro","Hada"],"abilities":["Bromista","Cacheo","Hurto"]},"Perrserker":{"name":"Perrserker","stats":[70,110,100,50,60,50],"types":["Acero"],"abilities":["Armadura Batalla","Alma Acerada","Garra Dura"]},"Sirfetchd":{"name":"Sirfetch’d","stats":[62,135,95,68,82,65],"types":["Lucha"],"abilities":["Intrépido","Impasible"]},"Mr-Rime":{"name":"Mr. Rime","stats":[80,85,75,110,100,70],"types":["Hielo","Psíquico"],"abilities":["Antibarrera","Tumbos","Gélido"]},"Runerigus":{"name":"Runerigus","stats":[58,95,145,50,105,30],"types":["Tierra","Fantasma"],"abilities":["Alma Errante"]},"Alcremie":{"name":"Alcremie","stats":[65,60,75,110,121,64],"types":["Hada"],"abilities":["Velo Aroma","Velo Dulce"]},"Falinks":{"name":"Falinks","stats":[65,100,100,70,60,75],"types":["Lucha"],"abilities":["Armadura Batalla","Competitivo"]},"Mega-Falinks":{"name":"Mega-Falinks","stats":[65,135,135,70,65,100],"types":["Lucha"],"abilities":["Competitivo"]},"Pincurchin":{"name":"Pincurchin","stats":[48,101,95,91,85,15],"types":["Eléctrico"],"abilities":["Electrogénesis","Pararrayos"]},"Indeedee-Macho":{"name":"Indeedee (Macho)","stats":[60,65,55,105,95,95],"types":["Psíquico","Normal"],"abilities":["Fuerza Mental","Psicogénesis","Sincronía"]},"Indeedee-Hembra":{"name":"Indeedee (Hembra)","stats":[70,55,65,95,105,85],"types":["Psíquico","Normal"],"abilities":["Ritmo Propio","Psicogénesis","Sincronía"]},"Morpeko":{"name":"Morpeko","stats":[58,95,58,70,58,97],"types":["Eléctrico","Siniestro"],"abilities":["Mutapetito"]},"Dragapult":{"name":"Dragapult","stats":[88,120,75,100,75,142],"types":["Dragón","Fantasma"],"abilities":["Cuerpo Puro","Cuerpo Maldito","Allanamiento"]},"Regieleki":{"name":"Regieleki","stats":[80,100,50,100,50,200],"types":["Eléctrico"],"abilities":["Transistor"]},"Regidrago":{"name":"Regidrago","stats":[200,100,50,100,50,80],"types":["Dragón"],"abilities":["Mandíbula Dragón"]},"Wyrdeer":{"name":"Wyrdeer","stats":[103,105,72,105,75,65],"types":["Normal","Psíquico"],"abilities":["Cacheo","Intimidación","Herbívoro"]},"Kleavor":{"name":"Kleavor","stats":[70,135,95,45,70,85],"types":["Bicho","Roca"],"abilities":["Cortante","Potencia Bruta","Enjambre"]},"Basculegion-Macho":{"name":"Basculegion (Macho)","stats":[120,112,65,80,75,78],"types":["Agua","Fantasma"],"abilities":["Adaptable","Rompemoldes","Nado Rápido"]},"Basculegion-Hembra":{"name":"Basculegion (Hembra)","stats":[120,92,65,100,75,78],"types":["Agua","Fantasma"],"abilities":["Adaptable","Rompemoldes","Nado Rápido"]},"Sneasler":{"name":"Sneasler","stats":[80,130,60,40,80,120],"types":["Lucha","Veneno"],"abilities":["Toque Tóxico","Presión","Liviano"]},"Overqwil":{"name":"Overqwil","stats":[85,115,95,65,65,85],"types":["Siniestro","Veneno"],"abilities":["Intimidación","Punto Tóxico","Nado Rápido"]},"Meowscarada":{"name":"Meowscarada","stats":[76,110,70,81,70,123],"types":["Planta","Siniestro"],"abilities":["Espesura","Mutatipo"]},"Skeledirge":{"name":"Skeledirge","stats":[104,75,100,110,75,66],"types":["Fuego","Fantasma"],"abilities":["Mar Llamas","Ignorante"]},"Quaquaval":{"name":"Quaquaval","stats":[85,120,80,85,75,85],"types":["Agua","Lucha"],"abilities":["Autoestima","Torrente"]},"Pawmot":{"name":"Pawmot","stats":[70,115,70,70,60,105],"types":["Eléctrico","Lucha"],"abilities":["Puño Férreo","Cura Natural","Absorbe Electricidad"]},"Maushold-Familia-de-Cuatro":{"name":"Maushold (Familia de Cuatro)","stats":[74,75,70,65,75,111],"types":["Normal"],"abilities":["Carrillo","Compiescolta","Experto"]},"Maushold-Familia-de-Tres":{"name":"Maushold (Familia de Tres)","stats":[74,75,70,65,75,111],"types":["Normal"],"abilities":["Carrillo","Compiescolta","Experto"]},"Arboliva":{"name":"Arboliva","stats":[78,69,90,125,109,39],"types":["Planta","Normal"],"abilities":["Cosecha","Disemillar"]},"Squawkabilly-Plumaje-Verde":{"name":"Squawkabilly (Plumaje Verde)","stats":[82,96,51,45,51,92],"types":["Normal","Volador"],"abilities":["Agallas","Entusiasmo","Intimidación"]},"Squawkabilly-Plumaje-Azul":{"name":"Squawkabilly (Plumaje Azul)","stats":[82,96,51,45,51,92],"types":["Normal","Volador"],"abilities":["Agallas","Entusiasmo","Intimidación"]},"Squawkabilly-Plumaje-Amarillo":{"name":"Squawkabilly (Plumaje Amarillo)","stats":[82,96,51,45,51,92],"types":["Normal","Volador"],"abilities":["Entusiasmo","Intimidación","Potencia Bruta"]},"Squawkabilly-Plumaje-Blanco":{"name":"Squawkabilly (Plumaje Blanco)","stats":[82,96,51,45,51,92],"types":["Normal","Volador"],"abilities":["Entusiasmo","Intimidación","Potencia Bruta"]},"Garganacl":{"name":"Garganacl","stats":[100,100,130,45,90,35],"types":["Roca"],"abilities":["Cuerpo Puro","Sal Purificadora","Robustez"]},"Armarouge":{"name":"Armarouge","stats":[85,60,100,125,80,75],"types":["Fuego","Psíquico"],"abilities":["Absorbe Fuego","Armadura Frágil"]},"Ceruledge":{"name":"Ceruledge","stats":[75,125,80,60,100,85],"types":["Fuego","Fantasma"],"abilities":["Absorbe Fuego","Armadura Frágil"]},"Bellibolt":{"name":"Bellibolt","stats":[109,64,91,103,83,45],"types":["Eléctrico"],"abilities":["Humedad","Dinamo","Electricidad Estática"]},"Mabosstiff":{"name":"Mabosstiff","stats":[80,120,90,60,70,85],"types":["Siniestro"],"abilities":["Perro Guardián","Intimidación","Vigilante"]},"Grafaiai":{"name":"Grafaiai","stats":[63,95,65,80,72,110],"types":["Veneno","Normal"],"abilities":["Liviano","Toque Tóxico","Bromista"]},"Scovillain":{"name":"Scovillain","stats":[65,108,65,108,65,75],"types":["Planta","Fuego"],"abilities":["Clorofila","Insomnio","Veleta"]},"Mega-Scovillain":{"name":"Mega-Scovillain","stats":[65,138,85,138,85,75],"types":["Planta","Fuego"],"abilities":["Salpicante"]},"Espathra":{"name":"Espathra","stats":[95,60,60,101,60,105],"types":["Psíquico"],"abilities":["Cacheo","Oportunista","Impulso"]},"Tinkaton":{"name":"Tinkaton","stats":[85,75,77,70,105,94],"types":["Hada","Acero"],"abilities":["Rompemoldes","Ritmo Propio","Hurto"]},"Palafin":{"name":"Palafin","stats":[100,70,72,53,62,100],"types":["Agua"],"abilities":["Cambio Heroico"]},"Palafin-Forma-Heroica":{"name":"Palafin (Forma Heroica)","stats":[100,160,97,106,87,100],"types":["Agua"],"abilities":["Cambio Heroico"]},"Orthworm":{"name":"Orthworm","stats":[70,85,145,60,55,65],"types":["Acero"],"abilities":["Geofagia","Velo Arena"]},"Glimmora":{"name":"Glimmora","stats":[83,55,90,130,81,86],"types":["Roca","Veneno"],"abilities":["Corrosión","Capa Tóxica"]},"Mega-Glimmora":{"name":"Mega-Glimmora","stats":[83,90,105,150,96,101],"types":["Roca","Veneno"],"abilities":["Adaptable"]},"Houndstone":{"name":"Houndstone","stats":[72,101,100,50,97,68],"types":["Fantasma"],"abilities":["Peluche","Ímpetu Arena"]},"Flamigo":{"name":"Flamigo","stats":[82,115,74,75,64,90],"types":["Volador","Lucha"],"abilities":["Intrépido","Tumbos","Unísono"]},"Dondozo":{"name":"Dondozo","stats":[150,100,115,65,65,35],"types":["Agua"],"abilities":["Despiste","Ignorante","Velo Agua"]},"Tatsugiri-Forma-Curvada":{"name":"Tatsugiri (Forma Curvada)","stats":[68,50,60,120,95,82],"types":["Dragón","Agua"],"abilities":["Comandar","Colector"]},"Tatsugiri-Forma-Languida":{"name":"Tatsugiri (Forma Lánguida)","stats":[68,50,60,120,95,82],"types":["Dragón","Agua"],"abilities":["Comandar","Colector"]},"Tatsugiri-Forma-Recta":{"name":"Tatsugiri (Forma Recta)","stats":[68,50,60,120,95,82],"types":["Dragón","Agua"],"abilities":["Comandar","Colector"]},"Annihilape":{"name":"Annihilape","stats":[110,115,80,50,90,90],"types":["Lucha","Fantasma"],"abilities":["Competitivo","Fuerza Mental","Espíritu Vital"]},"Farigiraf":{"name":"Farigiraf","stats":[120,90,70,110,70,60],"types":["Normal","Psíquico"],"abilities":["Cola Armadura","Rumia","Herbívoro"]},"Kingambit":{"name":"Kingambit","stats":[100,135,120,60,85,50],"types":["Siniestro","Acero"],"abilities":["Competitivo","Presión","General Supremo"]},"Baxcalibur":{"name":"Baxcalibur","stats":[115,145,92,75,86,87],"types":["Dragón","Hielo"],"abilities":["Termoconversión","Gélido"]},"Mega-Baxcalibur":{"name":"Mega-Baxcalibur","stats":[115,175,117,105,101,87],"types":["Dragón","Hielo"],"abilities":["Termoconversión"]},"Gholdengo":{"name":"Gholdengo","stats":[87,60,95,133,91,84],"types":["Acero","Fantasma"],"abilities":["Cuerpo Áureo"]},"Sinistcha":{"name":"Sinistcha","stats":[71,60,106,121,80,70],"types":["Planta","Fantasma"],"abilities":["Ignífugo","Hospitalidad"]},"Archaludon":{"name":"Archaludon","stats":[90,105,130,125,65,85],"types":["Acero","Dragón"],"abilities":["Acérrimo","Firmeza","Robustez"]},"Hydrapple":{"name":"Hydrapple","stats":[106,80,110,120,80,44],"types":["Planta","Dragón"],"abilities":["Regeneración","Viscosidad","Néctar Dulce"]},"Mega-Tatsugiri-Forma-Curvada":{"name":"Mega-Tatsugiri (Forma Curvada)","stats":[68,65,90,135,125,92],"types":["Dragón","Agua"],"abilities":["Comanda Especial"]},"Mega-Tatsugiri-Forma-Languida":{"name":"Mega-Tatsugiri (Forma Lánguida)","stats":[68,65,90,135,125,92],"types":["Dragón","Agua"],"abilities":["Comanda Especial"]},"Mega-Tatsugiri-Forma-Recta":{"name":"Mega-Tatsugiri (Forma Recta)","stats":[68,65,90,135,125,92],"types":["Dragón","Agua"],"abilities":["Comanda Especial"]}};
};
modules["pokemon"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const stats_1 = require("./stats");
const util_1 = require("./util");
const STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
const SPC = new Set(['spc']);
class Pokemon {
    constructor(gen, name, options = {}) {
        var _a;
        this.species = (0, util_1.extend)(true, {}, gen.species.get((0, util_1.toID)(name)), options.overrides);
        this.gen = gen;
        this.name = options.name || name;
        this.types = this.species.types;
        this.level = gen.num === 0 ? 50 : options.level || 100;
        this.gender = options.gender || this.species.gender || 'M';
        this.ability = options.ability || ((_a = this.species.abilities) === null || _a === void 0 ? void 0 : _a[0]) || undefined;
        this.abilityOn = !!options.abilityOn;
        this.isDynamaxed = options.isDynamaxed;
        this.dynamaxLevel = this.isDynamaxed
            ? (options.dynamaxLevel === undefined ? 10 : options.dynamaxLevel) : undefined;
        this.weightkg = this.isDynamaxed ? 0 : this.species.weightkg;
        this.alliesFainted = options.alliesFainted;
        this.boostedStat = options.boostedStat;
        this.teraType = options.teraType;
        this.item = options.item;
        this.nature = options.nature || 'Serious';
        this.ivs = Pokemon.withDefault(gen, gen.num === 0 ? {} : options.ivs, 31);
        this.evs = Pokemon.withDefault(gen, options.evs, gen.num === 0 || gen.num >= 3 ? 0 : 252);
        this.boosts = Pokemon.withDefault(gen, options.boosts, 0, false);
        if (gen.num > 0 && gen.num < 3) {
            this.ivs.hp = stats_1.Stats.DVToIV(stats_1.Stats.getHPDV({
                atk: this.ivs.atk,
                def: this.ivs.def,
                spe: this.ivs.spe,
                spc: this.ivs.spa,
            }));
        }
        this.rawStats = {};
        this.stats = {};
        for (const stat of STATS) {
            const val = this.calcStat(gen, stat);
            this.rawStats[stat] = val;
            this.stats[stat] = val;
        }
        const curHP = options.curHP || options.originalCurHP;
        this.originalCurHP = curHP && curHP <= this.rawStats.hp ? curHP : this.rawStats.hp;
        this.status = options.status || '';
        this.toxicCounter = options.toxicCounter || 0;
        this.moves = options.moves || [];
    }
    maxHP(original = false) {
        if (!original && this.isDynamaxed && this.species.baseStats.hp !== 1) {
            return Math.floor((this.rawStats.hp * (150 + 5 * this.dynamaxLevel)) / 100);
        }
        return this.rawStats.hp;
    }
    curHP(original = false) {
        if (!original && this.isDynamaxed && this.species.baseStats.hp !== 1) {
            return Math.ceil((this.originalCurHP * (150 + 5 * this.dynamaxLevel)) / 100);
        }
        return this.originalCurHP;
    }
    hasAbility(...abilities) {
        return !!(this.ability && abilities.includes(this.ability));
    }
    hasItem(...items) {
        return !!(this.item && items.includes(this.item));
    }
    hasStatus(...statuses) {
        return !!(this.status && statuses.includes(this.status));
    }
    hasType(...types) {
        for (const type of types) {
            if (this.teraType && this.teraType !== 'Stellar'
                ? this.teraType === type : this.types.includes(type)) {
                return true;
            }
        }
        return false;
    }
    hasOriginalType(...types) {
        for (const type of types) {
            if (this.types.includes(type))
                return true;
        }
        return false;
    }
    named(...names) {
        return names.includes(this.name);
    }
    clone() {
        return new Pokemon(this.gen, this.name, {
            level: this.level,
            ability: this.ability,
            abilityOn: this.abilityOn,
            isDynamaxed: this.isDynamaxed,
            dynamaxLevel: this.dynamaxLevel,
            alliesFainted: this.alliesFainted,
            boostedStat: this.boostedStat,
            item: this.item,
            gender: this.gender,
            nature: this.nature,
            ivs: (0, util_1.extend)(true, {}, this.ivs),
            evs: (0, util_1.extend)(true, {}, this.evs),
            boosts: (0, util_1.extend)(true, {}, this.boosts),
            originalCurHP: this.originalCurHP,
            status: this.status,
            teraType: this.teraType,
            toxicCounter: this.toxicCounter,
            moves: this.moves.slice(),
            overrides: this.species,
        });
    }
    calcStat(gen, stat) {
        return stats_1.Stats.calcStat(gen, stat, this.species.baseStats[stat], this.ivs[stat], this.evs[stat], this.level, this.nature);
    }
    static getForme(gen, speciesName, item, moveName) {
        const species = gen.species.get((0, util_1.toID)(speciesName));
        if (!(species === null || species === void 0 ? void 0 : species.otherFormes)) {
            return speciesName;
        }
        let i = 0;
        if ((item &&
            ((item.includes('ite') && !item.includes('ite Y')) ||
                (speciesName === 'Groudon' && item === 'Red Orb') ||
                (speciesName === 'Kyogre' && item === 'Blue Orb'))) ||
            (moveName && speciesName === 'Meloetta' && moveName === 'Relic Song') ||
            (speciesName === 'Rayquaza' && moveName === 'Dragon Ascent')) {
            i = 1;
        }
        else if (item === null || item === void 0 ? void 0 : item.includes('ite Y')) {
            i = 2;
        }
        return i ? species.otherFormes[i - 1] : species.name;
    }
    static withDefault(gen, current, val, match = true) {
        const cur = {};
        if (current) {
            (0, util_1.assignWithout)(cur, current, SPC);
            if (current.spc !== undefined) {
                cur.spa = current.spc;
                cur.spd = current.spc;
            }
            if (match && gen.num > 0 && gen.num <= 2 && current.spa !== current.spd) {
                throw new Error('Special Attack and Special Defense must match in Gen 1 and Gen 2');
            }
        }
        return Object.assign({ hp: val, atk: val, def: val, spa: val, spd: val, spe: val }, cur);
    }
}
exports.Pokemon = Pokemon;
//# sourceMappingURL=pokemon.js.map
};
modules["items"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

exports.getItemBoostType = getItemBoostType;
exports.getBerryResistType = getBerryResistType;
exports.getFlingPower = getFlingPower;
exports.getNaturalGift = getNaturalGift;
exports.getTechnoBlast = getTechnoBlast;
exports.getMultiAttack = getMultiAttack;
const util_1 = require("./util");
exports.SEED_BOOSTED_STAT = {
    'Electric Seed': 'def',
    'Grassy Seed': 'def',
    'Misty Seed': 'spd',
    'Psychic Seed': 'spd',
};
function getItemBoostType(item) {
    switch (item) {
        case 'Draco Plate':
        case 'Dragon Fang':
            return 'Dragon';
        case 'Dread Plate':
        case 'Black Glasses':
            return 'Dark';
        case 'Earth Plate':
        case 'Soft Sand':
            return 'Ground';
        case 'Fist Plate':
        case 'Black Belt':
            return 'Fighting';
        case 'Flame Plate':
        case 'Charcoal':
            return 'Fire';
        case 'Icicle Plate':
        case 'Never-Melt Ice':
            return 'Ice';
        case 'Insect Plate':
        case 'Silver Powder':
            return 'Bug';
        case 'Iron Plate':
        case 'Metal Coat':
            return 'Steel';
        case 'Meadow Plate':
        case 'Rose Incense':
        case 'Miracle Seed':
            return 'Grass';
        case 'Mind Plate':
        case 'Odd Incense':
        case 'Twisted Spoon':
            return 'Psychic';
        case 'Fairy Feather':
        case 'Pixie Plate':
            return 'Fairy';
        case 'Sky Plate':
        case 'Sharp Beak':
            return 'Flying';
        case 'Splash Plate':
        case 'Sea Incense':
        case 'Wave Incense':
        case 'Mystic Water':
            return 'Water';
        case 'Spooky Plate':
        case 'Spell Tag':
            return 'Ghost';
        case 'Stone Plate':
        case 'Rock Incense':
        case 'Hard Stone':
            return 'Rock';
        case 'Toxic Plate':
        case 'Poison Barb':
            return 'Poison';
        case 'Zap Plate':
        case 'Magnet':
            return 'Electric';
        case 'Silk Scarf':
        case 'Pink Bow':
        case 'Polkadot Bow':
            return 'Normal';
        default:
            return undefined;
    }
}
function getBerryResistType(berry) {
    switch (berry) {
        case 'Chilan Berry':
            return 'Normal';
        case 'Occa Berry':
            return 'Fire';
        case 'Passho Berry':
            return 'Water';
        case 'Wacan Berry':
            return 'Electric';
        case 'Rindo Berry':
            return 'Grass';
        case 'Yache Berry':
            return 'Ice';
        case 'Chople Berry':
            return 'Fighting';
        case 'Kebia Berry':
            return 'Poison';
        case 'Shuca Berry':
            return 'Ground';
        case 'Coba Berry':
            return 'Flying';
        case 'Payapa Berry':
            return 'Psychic';
        case 'Tanga Berry':
            return 'Bug';
        case 'Charti Berry':
            return 'Rock';
        case 'Kasib Berry':
            return 'Ghost';
        case 'Haban Berry':
            return 'Dragon';
        case 'Colbur Berry':
            return 'Dark';
        case 'Babiri Berry':
            return 'Steel';
        case 'Roseli Berry':
            return 'Fairy';
        default:
            return undefined;
    }
}
const FLING_120 = new Set([
    'TR24',
    'TR28',
    'TR34',
    'TR39',
    'TR53',
    'TR55',
    'TR64',
    'TR66',
    'TR72',
    'TR73',
]);
const FLING_100 = new Set([
    'Hard Stone',
    'Room Service',
    'Claw Fossil',
    'Dome Fossil',
    'Helix Fossil',
    'Old Amber',
    'Root Fossil',
    'Armor Fossil',
    'Old Amber',
    'Fossilized Bird',
    'Fossilized Dino',
    'Fossilized Drake',
    'Fossilized Fish',
    'Plume Fossil',
    'Jaw Fossil',
    'Cover Fossil',
    'Sail Fossil',
    'Rare Bone',
    'Skull Fossil',
    'TR10',
    'TR31',
    'TR75',
]);
const FLING_90 = new Set([
    'Deep Sea Tooth',
    'Thick Club',
    'TR02',
    'TR04',
    'TR05',
    'TR08',
    'TR11',
    'TR22',
    'TR35',
    'TR42',
    'TR45',
    'TR50',
    'TR61',
    'TR65',
    'TR67',
    'TR86',
    'TR90',
    'TR96',
]);
const FLING_85 = new Set(['TR01', 'TR41', 'TR62', 'TR93', 'TR97', 'TR98']);
const FLING_80 = new Set([
    'Assault Vest',
    'Blunder Policy',
    'Chipped Pot',
    'Cracked Pot',
    'Heavy-Duty Boots',
    'Weakness Policy',
    'Quick Claw',
    'Dawn Stone',
    'Dusk Stone',
    'Electirizer',
    'Magmarizer',
    'Oval Stone',
    'Protector',
    'Sachet',
    'Whipped Dream',
    'Razor Claw',
    'Shiny Stone',
    'TR16',
    'TR18',
    'TR19',
    'TR25',
    'TR32',
    'TR33',
    'TR47',
    'TR56',
    'TR57',
    'TR58',
    'TR59',
    'TR60',
    'TR63',
    'TR69',
    'TR70',
    'TR74',
    'TR84',
    'TR87',
    'TR92',
    'TR95',
    'TR99',
]);
const FLING_70 = new Set([
    'Poison Barb',
    'Dragon Fang',
    'Power Anklet',
    'Power Band',
    'Power Belt',
    'Power Bracer',
    'Power Lens',
    'Power Weight',
]);
const FLING_60 = new Set([
    'Adamant Orb',
    'Damp Rock',
    'Heat Rock',
    'Leek',
    'Lustrous Orb',
    'Macho Brace',
    'Rocky Helmet',
    'Stick',
    'Utility Umbrella',
    'Terrain Extender',
]);
const FLING_30 = new Set([
    'Absorb Bulb',
    'Black Belt',
    'Black Sludge',
    'Black Glasses',
    'Cell Battery',
    'Charcoal',
    'Deep Sea Scale',
    'Flame Orb',
    'King\'s Rock',
    'Life Orb',
    'Light Ball',
    'Light Clay',
    'Magnet',
    'Metal Coat',
    'Miracle Seed',
    'Mystic Water',
    'Never-Melt Ice',
    'Razor Fang',
    'Scope Lens',
    'Soul Dew',
    'Spell Tag',
    'Sweet Apple',
    'Tart Apple',
    'Throat Spray',
    'Toxic Orb',
    'Twisted Spoon',
    'Dragon Scale',
    'Energy Powder',
    'Fire Stone',
    'Leaf Stone',
    'Moon Stone',
    'Sun Stone',
    'Thunder Stone',
    'Up-Grade',
    'Water Stone',
    'Berry Juice',
    'Black Sludge',
    'Prism Scale',
    'Ice Stone',
    'Gold Bottle Cap',
    'Luminous Moss',
    'Eject Button',
    'Snowball',
    'Bottle Cap',
]);
const FLING_10 = new Set([
    'Air Balloon',
    'Berry Sweet',
    'Choice Band',
    'Choice Scarf',
    'Choice Specs',
    'Clover Sweet',
    'Destiny Knot',
    'Electric Seed',
    'Expert Belt',
    'Flower Sweet',
    'Focus Band',
    'Focus Sash',
    'Full Incense',
    'Grassy Seed',
    'Lagging Tail',
    'Lax Incense',
    'Leftovers',
    'Love Sweet',
    'Mental Herb',
    'Metal Powder',
    'Mint Berry',
    'Miracle Berry',
    'Misty Seed',
    'Muscle Band',
    'Power Herb',
    'Psychic Seed',
    'Odd Incense',
    'Quick Powder',
    'Reaper Cloth',
    'Red Card',
    'Ribbon Sweet',
    'Ring Target',
    'Rock Incense',
    'Rose Incense',
    'Sea Incense',
    'Shed Shell',
    'Silk Scarf',
    'Silver Powder',
    'Smooth Rock',
    'Soft Sand',
    'Soothe Bell',
    'Star Sweet',
    'Strawberry Sweet',
    'Wave Incense',
    'White Herb',
    'Wide Lens',
    'Wise Glasses',
    'Zoom Lens',
    'Silver Powder',
    'Power Herb',
    'TR00',
    'TR07',
    'TR12',
    'TR13',
    'TR14',
    'TR17',
    'TR20',
    'TR21',
    'TR23',
    'TR26',
    'TR27',
    'TR29',
    'TR30',
    'TR37',
    'TR38',
    'TR40',
    'TR44',
    'TR46',
    'TR48',
    'TR49',
    'TR51',
    'TR52',
    'TR54',
    'TR68',
    'TR76',
    'TR77',
    'TR79',
    'TR80',
    'TR83',
    'TR85',
    'TR88',
    'TR91',
]);
function getFlingPower(item, gen = 9) {
    if (!item)
        return 0;
    if (item === 'Big Nugget' && gen <= 7)
        return 30;
    if (['Big Nugget', 'Iron Ball', 'TR43', 'TR71'].includes(item))
        return 130;
    if (FLING_120.has(item))
        return 85;
    if (['TR03', 'TR06', 'TR09', 'TR15', 'TR89'].includes(item))
        return 110;
    if (FLING_100.has(item))
        return 100;
    if (['TR36', 'TR78', 'TR81', 'TR94'].includes(item))
        return 95;
    if (item.includes('Plate') || FLING_90.has(item))
        return 90;
    if (FLING_85.has(item))
        return 85;
    if (FLING_80.has(item))
        return 80;
    if (FLING_70.has(item))
        return 70;
    if (FLING_60.has(item))
        return 60;
    if (['Eject Pack', 'Sharp Beak', 'Dubious Disc'].includes(item))
        return 50;
    if (['Icy Rock', 'Eviolite', 'Lucky Punch'].includes(item))
        return 40;
    if (FLING_30.has(item))
        return 30;
    if (['TR82', 'Pretty Feather'].includes(item))
        return 20;
    if (item.includes('Berry') || FLING_10.has(item))
        return 10;
    return 0;
}
function getNaturalGift(gen, item) {
    var _a;
    const gift = (_a = gen.items.get((0, util_1.toID)(item))) === null || _a === void 0 ? void 0 : _a.naturalGift;
    return gift ? { t: gift.type, p: gift.basePower } : { t: 'Normal', p: 1 };
}
function getTechnoBlast(item) {
    switch (item) {
        case 'Burn Drive':
            return 'Fire';
        case 'Chill Drive':
            return 'Ice';
        case 'Douse Drive':
            return 'Water';
        case 'Shock Drive':
            return 'Electric';
        default:
            return undefined;
    }
}
function getMultiAttack(item) {
    if (item.includes('Memory')) {
        return item.substring(0, item.indexOf(' '));
    }
    return undefined;
}
//# sourceMappingURL=items.js.map
};
modules["data/types"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const util_1 = require("../util");
const RBY = {
    '???': {
        Normal: 1,
        Grass: 1,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 1,
        Ground: 1,
        Rock: 1,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 1,
    },
    Normal: {
        '???': 1,
        Normal: 1,
        Grass: 1,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 1,
        Ground: 1,
        Rock: 0.5,
        Fighting: 1,
        Psychic: 1,
        Ghost: 0,
        Dragon: 1,
    },
    Grass: {
        '???': 1,
        Normal: 1,
        Grass: 0.5,
        Fire: 0.5,
        Water: 2,
        Electric: 1,
        Ice: 1,
        Flying: 0.5,
        Bug: 0.5,
        Poison: 0.5,
        Ground: 2,
        Rock: 2,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 0.5,
    },
    Fire: {
        '???': 1,
        Normal: 1,
        Grass: 2,
        Fire: 0.5,
        Water: 0.5,
        Electric: 1,
        Ice: 2,
        Flying: 1,
        Bug: 2,
        Poison: 1,
        Ground: 1,
        Rock: 0.5,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 0.5,
    },
    Water: {
        '???': 1,
        Normal: 1,
        Grass: 0.5,
        Fire: 2,
        Water: 0.5,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 1,
        Ground: 2,
        Rock: 2,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 0.5,
    },
    Electric: {
        '???': 1,
        Normal: 1,
        Grass: 0.5,
        Fire: 1,
        Water: 2,
        Electric: 0.5,
        Ice: 1,
        Flying: 2,
        Bug: 1,
        Poison: 1,
        Ground: 0,
        Rock: 1,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 0.5,
    },
    Ice: {
        '???': 1,
        Normal: 1,
        Grass: 2,
        Fire: 1,
        Water: 0.5,
        Electric: 1,
        Ice: 0.5,
        Flying: 2,
        Bug: 1,
        Poison: 1,
        Ground: 2,
        Rock: 1,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 2,
    },
    Flying: {
        '???': 1,
        Normal: 1,
        Grass: 2,
        Fire: 1,
        Water: 1,
        Electric: 0.5,
        Ice: 1,
        Flying: 1,
        Bug: 2,
        Poison: 1,
        Ground: 1,
        Rock: 0.5,
        Fighting: 2,
        Psychic: 1,
        Ghost: 1,
        Dragon: 1,
    },
    Bug: {
        '???': 1,
        Normal: 1,
        Grass: 2,
        Fire: 0.5,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 0.5,
        Bug: 1,
        Poison: 2,
        Ground: 1,
        Rock: 1,
        Fighting: 0.5,
        Psychic: 2,
        Ghost: 0.5,
        Dragon: 1,
    },
    Poison: {
        '???': 1,
        Normal: 1,
        Grass: 2,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 2,
        Poison: 0.5,
        Ground: 0.5,
        Rock: 0.5,
        Fighting: 1,
        Psychic: 1,
        Ghost: 0.5,
        Dragon: 1,
    },
    Ground: {
        '???': 1,
        Normal: 1,
        Grass: 0.5,
        Fire: 2,
        Water: 1,
        Electric: 2,
        Ice: 1,
        Flying: 0,
        Bug: 0.5,
        Poison: 2,
        Ground: 1,
        Rock: 2,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 1,
    },
    Rock: {
        '???': 1,
        Normal: 1,
        Grass: 1,
        Fire: 2,
        Water: 1,
        Electric: 1,
        Ice: 2,
        Flying: 2,
        Bug: 2,
        Poison: 1,
        Ground: 0.5,
        Rock: 1,
        Fighting: 0.5,
        Psychic: 1,
        Ghost: 1,
        Dragon: 1,
    },
    Fighting: {
        '???': 1,
        Normal: 2,
        Grass: 1,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 2,
        Flying: 0.5,
        Bug: 0.5,
        Poison: 0.5,
        Ground: 1,
        Rock: 2,
        Fighting: 1,
        Psychic: 0.5,
        Ghost: 0,
        Dragon: 1,
    },
    Psychic: {
        '???': 1,
        Normal: 1,
        Grass: 1,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 2,
        Ground: 1,
        Rock: 1,
        Fighting: 2,
        Psychic: 0.5,
        Ghost: 1,
        Dragon: 1,
    },
    Ghost: {
        '???': 1,
        Normal: 0,
        Grass: 1,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 1,
        Ground: 1,
        Rock: 1,
        Fighting: 1,
        Psychic: 0,
        Ghost: 2,
        Dragon: 1,
    },
    Dragon: {
        '???': 1,
        Normal: 1,
        Grass: 1,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 1,
        Ground: 1,
        Rock: 1,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 2,
    },
};
const GSC = (0, util_1.extend)(true, {}, RBY, {
    '???': { Dark: 1, Steel: 1 },
    Normal: { Dark: 1, Steel: 0.5 },
    Grass: { Dark: 1, Steel: 0.5 },
    Fire: { Dark: 1, Steel: 2 },
    Water: { Dark: 1, Steel: 1 },
    Electric: { Dark: 1, Steel: 1 },
    Ice: { Fire: 0.5, Dark: 1, Steel: 0.5 },
    Flying: { Dark: 1, Steel: 0.5 },
    Bug: { Poison: 0.5, Dark: 2, Steel: 0.5 },
    Poison: { Bug: 1, Dark: 1, Steel: 0 },
    Ground: { Dark: 1, Steel: 2 },
    Rock: { Dark: 1, Steel: 0.5 },
    Fighting: { Dark: 2, Steel: 2 },
    Psychic: { Dark: 0, Steel: 0.5 },
    Ghost: { Psychic: 2, Dark: 0.5, Steel: 0.5 },
    Dragon: { Dark: 1, Steel: 0.5 },
    Dark: {
        '???': 1,
        Normal: 1,
        Grass: 1,
        Fire: 1,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 1,
        Ground: 1,
        Rock: 1,
        Fighting: 0.5,
        Psychic: 2,
        Ghost: 2,
        Dragon: 1,
        Dark: 0.5,
        Steel: 0.5,
    },
    Steel: {
        '???': 1,
        Normal: 1,
        Grass: 1,
        Fire: 0.5,
        Water: 0.5,
        Electric: 0.5,
        Ice: 2,
        Flying: 1,
        Bug: 1,
        Poison: 1,
        Ground: 1,
        Rock: 2,
        Fighting: 1,
        Psychic: 1,
        Ghost: 1,
        Dragon: 1,
        Dark: 1,
        Steel: 0.5,
    },
});
const ADV = GSC;
const DPP = GSC;
const BW = GSC;
const XY = (0, util_1.extend)(true, {}, GSC, {
    '???': { Fairy: 1 },
    Normal: { Fairy: 1 },
    Grass: { Fairy: 1 },
    Fire: { Fairy: 1 },
    Water: { Fairy: 1 },
    Electric: { Fairy: 1 },
    Ice: { Fairy: 1 },
    Flying: { Fairy: 1 },
    Bug: { Fairy: 0.5 },
    Poison: { Fairy: 2 },
    Ground: { Fairy: 1 },
    Rock: { Fairy: 1 },
    Fighting: { Fairy: 0.5 },
    Psychic: { Fairy: 1 },
    Ghost: { Steel: 1, Fairy: 1 },
    Dragon: { Fairy: 0 },
    Dark: { Steel: 1, Fairy: 0.5 },
    Steel: { Fairy: 2 },
    Fairy: {
        '???': 1,
        Normal: 1,
        Grass: 1,
        Fire: 0.5,
        Water: 1,
        Electric: 1,
        Ice: 1,
        Flying: 1,
        Bug: 1,
        Poison: 0.5,
        Ground: 1,
        Rock: 1,
        Fighting: 2,
        Psychic: 1,
        Ghost: 1,
        Dragon: 2,
        Dark: 2,
        Steel: 0.5,
        Fairy: 1,
    },
});
const SM = XY;
const SS = SM;
const SV = (0, util_1.extend)(true, {}, SS, {
    '???': { Stellar: 1 },
    Normal: { Stellar: 1 },
    Grass: { Stellar: 1 },
    Fire: { Stellar: 1 },
    Water: { Stellar: 1 },
    Electric: { Stellar: 1 },
    Ice: { Stellar: 1 },
    Flying: { Stellar: 1 },
    Bug: { Stellar: 1 },
    Poison: { Stellar: 1 },
    Ground: { Stellar: 1 },
    Rock: { Stellar: 1 },
    Fighting: { Stellar: 1 },
    Psychic: { Stellar: 1 },
    Ghost: { Stellar: 1 },
    Dragon: { Stellar: 1 },
    Dark: { Stellar: 1 },
    Steel: { Stellar: 1 },
    Fairy: { Stellar: 1 },
    Stellar: {
        '???': 1,
    },
});
const CHAMPIONS = SS;
exports.TYPE_CHART = [CHAMPIONS, RBY, GSC, ADV, DPP, BW, XY, SM, SS, SV];
class Types {
    constructor(gen) {
        this.gen = gen;
    }
    get(id) {
        return TYPES_BY_ID[this.gen][id];
    }
    *[Symbol.iterator]() {
        for (const id in TYPES_BY_ID[this.gen]) {
            yield this.get(id);
        }
    }
}
exports.Types = Types;
class Type {
    constructor(name, effectiveness) {
        this.kind = 'Type';
        this.id = (0, util_1.toID)(name);
        this.name = name;
        this.effectiveness = effectiveness;
    }
}
const TYPES_BY_ID = [];
for (const typeChart of exports.TYPE_CHART) {
    const map = {};
    for (const type in typeChart) {
        const t = new Type(type, Object.assign({}, typeChart[type]));
        map[t.id] = t;
    }
    TYPES_BY_ID.push(map);
}
//# sourceMappingURL=types.js.map
};
modules["data/moves"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const util_1 = require("../util");
const RBY = {
    '(No Move)': { bp: 0, category: 'Status', type: 'Normal' },
    Absorb: { bp: 20, type: 'Grass', drain: [1, 2] },
    Acid: { bp: 40, type: 'Poison' },
    Amnesia: { bp: 0, category: 'Status', type: 'Psychic' },
    'Aurora Beam': { bp: 65, type: 'Ice' },
    Barrage: { bp: 15, type: 'Normal', multihit: [2, 5] },
    Bide: { bp: 0, type: '???' },
    Bind: { bp: 15, type: 'Normal' },
    Bite: { bp: 60, type: 'Normal' },
    Blizzard: { bp: 120, type: 'Ice' },
    Bonemerang: { bp: 50, type: 'Ground', multihit: 2 },
    Bubble: { bp: 20, type: 'Water' },
    'Bubble Beam': { bp: 65, type: 'Water' },
    Clamp: { bp: 35, type: 'Water' },
    'Comet Punch': { bp: 18, type: 'Normal', multihit: [2, 5] },
    Constrict: { bp: 10, type: 'Normal' },
    Conversion: { bp: 0, category: 'Status', type: 'Normal' },
    Counter: { bp: 1, type: 'Fighting' },
    Crabhammer: { bp: 90, type: 'Water' },
    'Defense Curl': { bp: 0, category: 'Status', type: 'Normal' },
    Dig: { bp: 100, type: 'Ground' },
    Disable: { bp: 0, category: 'Status', type: 'Normal' },
    'Dizzy Punch': { bp: 70, type: 'Normal' },
    'Double-Edge': { bp: 100, type: 'Normal', recoil: [25, 100] },
    'Double Kick': { bp: 30, type: 'Fighting', multihit: 2 },
    'Double Slap': { bp: 15, type: 'Normal', multihit: [2, 5] },
    'Dragon Rage': { bp: 1, type: 'Dragon' },
    'Dream Eater': { bp: 100, type: 'Psychic', drain: [1, 2] },
    Earthquake: { bp: 100, type: 'Ground' },
    Explosion: { bp: 170, type: 'Normal' },
    'Fire Blast': { bp: 120, type: 'Fire' },
    'Fire Spin': { bp: 15, type: 'Fire' },
    Fissure: { bp: 0, type: 'Ground' },
    Fly: { bp: 70, type: 'Flying' },
    'Focus Energy': { bp: 0, category: 'Status', type: 'Normal' },
    'Fury Attack': { bp: 15, type: 'Normal', multihit: [2, 5] },
    'Fury Swipes': { bp: 18, type: 'Normal', multihit: [2, 5] },
    Glare: { bp: 0, category: 'Status', type: 'Normal' },
    Growth: { bp: 0, category: 'Status', type: 'Normal' },
    Guillotine: { bp: 0, type: 'Normal' },
    Gust: { bp: 40, type: 'Normal' },
    Haze: { bp: 0, category: 'Status', type: 'Ice' },
    'High Jump Kick': { bp: 85, type: 'Fighting', hasCrashDamage: true },
    'Horn Drill': { bp: 0, type: 'Normal' },
    'Hyper Beam': { bp: 150, type: 'Normal' },
    'Jump Kick': { bp: 70, type: 'Fighting', hasCrashDamage: true },
    'Karate Chop': { bp: 50, type: 'Normal' },
    'Leech Seed': { bp: 0, category: 'Status', type: 'Grass' },
    'Light Screen': { bp: 0, category: 'Status', type: 'Psychic' },
    Metronome: { bp: 0, category: 'Status', type: 'Normal' },
    Mimic: { bp: 0, category: 'Status', type: 'Normal' },
    Minimize: { bp: 0, category: 'Status', type: 'Normal' },
    'Mirror Move': { bp: 0, category: 'Status', type: 'Flying' },
    Mist: { bp: 0, category: 'Status', type: 'Ice' },
    'Night Shade': { bp: 1, type: 'Ghost' },
    'Petal Dance': { bp: 70, type: 'Grass' },
    'Pin Missile': { bp: 14, type: 'Bug', multihit: [2, 5] },
    'Poison Sting': { bp: 15, type: 'Poison' },
    Psychic: { bp: 90, type: 'Psychic' },
    Psywave: { bp: 1, type: 'Psychic' },
    Rage: { bp: 20, type: 'Normal' },
    'Razor Leaf': { bp: 55, type: 'Grass' },
    'Razor Wind': { bp: 80, type: 'Normal' },
    Recover: { bp: 0, category: 'Status', type: 'Normal' },
    Reflect: { bp: 0, category: 'Status', type: 'Psychic' },
    Rest: { bp: 0, category: 'Status', type: 'Psychic' },
    Roar: { bp: 0, category: 'Status', type: 'Normal' },
    'Rock Slide': { bp: 75, type: 'Rock' },
    'Rock Throw': { bp: 50, type: 'Rock' },
    'Sand Attack': { bp: 0, category: 'Status', type: 'Normal' },
    'Seismic Toss': { bp: 1, type: 'Fighting' },
    'Self-Destruct': { bp: 130, type: 'Normal' },
    'Skull Bash': { bp: 100, type: 'Normal' },
    Slash: { bp: 70, type: 'Normal' },
    Sludge: { bp: 65, type: 'Poison' },
    'Soft-Boiled': { bp: 0, category: 'Status', type: 'Normal' },
    'Solar Beam': { bp: 120, type: 'Grass' },
    'Sonic Boom': { bp: 1, type: 'Normal' },
    'Spike Cannon': { bp: 20, type: 'Normal', multihit: [2, 5] },
    Stomp: { bp: 65, type: 'Normal' },
    Struggle: { bp: 50, type: 'Normal', recoil: [1, 2] },
    'Stun Spore': { bp: 0, category: 'Status', type: 'Grass' },
    Submission: { bp: 80, type: 'Fighting', recoil: [1, 4] },
    Substitute: { bp: 0, category: 'Status', type: 'Normal' },
    'Super Fang': { bp: 1, type: 'Normal' },
    Swift: { bp: 60, type: 'Normal' },
    'Take Down': { bp: 90, type: 'Normal', recoil: [1, 4] },
    Thrash: { bp: 90, type: 'Normal' },
    Thunder: { bp: 120, type: 'Electric' },
    'Thunder Wave': { bp: 0, category: 'Status', type: 'Electric' },
    Transform: { bp: 0, category: 'Status', type: 'Normal' },
    'Tri Attack': { bp: 80, type: 'Normal' },
    Twineedle: { bp: 25, type: 'Bug', multihit: 2 },
    Whirlwind: { bp: 0, category: 'Status', type: 'Normal' },
    'Wing Attack': { bp: 35, type: 'Flying' },
    Wrap: { bp: 15, type: 'Normal' },
    Growl: { bp: 0, category: 'Status', type: 'Normal' },
    Leer: { bp: 0, category: 'Status', type: 'Normal' },
    'Low Kick': { bp: 50, type: 'Fighting' },
    'Poison Gas': { bp: 0, category: 'Status', type: 'Poison' },
    'Poison Powder': { bp: 0, category: 'Status', type: 'Poison' },
    'Sky Attack': { bp: 140, type: 'Flying' },
    'String Shot': { bp: 0, category: 'Status', type: 'Bug' },
    Surf: { bp: 95, type: 'Water' },
    'Tail Whip': { bp: 0, category: 'Status', type: 'Normal' },
    Toxic: { bp: 0, category: 'Status', type: 'Poison' },
    Flash: { bp: 0, category: 'Status', type: 'Normal' },
    Hypnosis: { bp: 0, category: 'Status', type: 'Psychic' },
    'Leech Life': { bp: 20, type: 'Bug', drain: [1, 2] },
    'Mega Drain': { bp: 40, type: 'Grass', drain: [1, 2] },
    'Vine Whip': { bp: 35, type: 'Grass' },
    Waterfall: { bp: 80, type: 'Water' },
    Tackle: { bp: 35, type: 'Normal' },
    'Acid Armor': { bp: 0, category: 'Status', type: 'Poison' },
    Barrier: { bp: 0, category: 'Status', type: 'Psychic' },
    'Body Slam': { bp: 85, type: 'Normal' },
    Flamethrower: { bp: 95, type: 'Fire' },
    'Hydro Pump': { bp: 120, type: 'Water' },
    'Ice Beam': { bp: 95, type: 'Ice' },
    Lick: { bp: 20, type: 'Ghost' },
    Screech: { bp: 0, category: 'Status', type: 'Normal' },
    Sing: { bp: 0, category: 'Status', type: 'Normal' },
    'Sleep Powder': { bp: 0, category: 'Status', type: 'Grass' },
    Smog: { bp: 20, type: 'Poison' },
    Spore: { bp: 0, category: 'Status', type: 'Grass' },
    Supersonic: { bp: 0, category: 'Status', type: 'Normal' },
    'Swords Dance': { bp: 0, category: 'Status', type: 'Normal' },
    Thunderbolt: { bp: 95, type: 'Electric' },
    'Bone Club': { bp: 65, type: 'Ground' },
    'Egg Bomb': { bp: 100, type: 'Normal' },
    'Hyper Fang': { bp: 80, type: 'Normal' },
    Kinesis: { bp: 0, category: 'Status', type: 'Psychic' },
    'Lovely Kiss': { bp: 0, category: 'Status', type: 'Normal' },
    Meditate: { bp: 0, category: 'Status', type: 'Psychic' },
    'Rolling Kick': { bp: 60, type: 'Fighting' },
    Sharpen: { bp: 0, category: 'Status', type: 'Normal' },
    Teleport: { bp: 0, category: 'Status', type: 'Psychic' },
    Agility: { bp: 0, category: 'Status', type: 'Psychic' },
    'Confuse Ray': { bp: 0, category: 'Status', type: 'Ghost' },
    Confusion: { bp: 50, type: 'Psychic' },
    Cut: { bp: 50, type: 'Normal' },
    'Double Team': { bp: 0, category: 'Status', type: 'Normal' },
    'Drill Peck': { bp: 80, type: 'Flying' },
    Ember: { bp: 40, type: 'Fire' },
    'Fire Punch': { bp: 75, type: 'Fire' },
    Harden: { bp: 0, category: 'Status', type: 'Normal' },
    Headbutt: { bp: 70, type: 'Normal' },
    'Horn Attack': { bp: 65, type: 'Normal' },
    'Ice Punch': { bp: 75, type: 'Ice' },
    'Mega Kick': { bp: 120, type: 'Normal' },
    'Mega Punch': { bp: 80, type: 'Normal' },
    'Paleo Wave': { bp: 85, type: 'Rock' },
    'Pay Day': { bp: 40, type: 'Normal' },
    Peck: { bp: 35, type: 'Flying' },
    'Polar Flare': { bp: 75, type: 'Fire' },
    Pound: { bp: 40, type: 'Normal' },
    Psybeam: { bp: 65, type: 'Psychic' },
    'Quick Attack': { bp: 40, type: 'Normal', priority: 1 },
    Scratch: { bp: 40, type: 'Normal' },
    'Shadow Strike': { bp: 80, type: 'Ghost' },
    Slam: { bp: 80, type: 'Normal' },
    Smokescreen: { bp: 0, category: 'Status', type: 'Normal' },
    Splash: { bp: 0, category: 'Status', type: 'Normal' },
    Strength: { bp: 80, type: 'Normal' },
    'Thunder Punch': { bp: 75, type: 'Electric' },
    'Thunder Shock': { bp: 40, type: 'Electric' },
    'Vise Grip': { bp: 55, type: 'Normal' },
    'Water Gun': { bp: 40, type: 'Water' },
    Withdraw: { bp: 0, category: 'Status', type: 'Water' },
};
const GSC_PATCH = {
    Bide: { type: 'Normal' },
    Counter: { bp: 0 },
    Dig: { bp: 60 },
    'Double-Edge': { bp: 120 },
    Explosion: { bp: 250 },
    Gust: { type: 'Flying' },
    'Karate Chop': { type: 'Fighting' },
    Psywave: { bp: 0 },
    'Self-Destruct': { bp: 200 },
    Struggle: { recoil: [1, 4] },
    'Dragon Rage': { bp: 0 },
    Bite: { type: 'Dark' },
    'Night Shade': { bp: 0 },
    'Sand Attack': { type: 'Ground' },
    'Seismic Toss': { bp: 0 },
    'Sonic Boom': { bp: 0 },
    'Super Fang': { bp: 0 },
    'Wing Attack': { bp: 60 },
    Aeroblast: { bp: 100, type: 'Flying' },
    Attract: { bp: 0, category: 'Status', type: 'Normal' },
    'Beat Up': { bp: 10, type: 'Dark' },
    'Belly Drum': { bp: 0, category: 'Status', type: 'Normal' },
    'Conversion 2': { bp: 0, category: 'Status', type: 'Normal' },
    'Cross Chop': { bp: 100, type: 'Fighting' },
    Curse: { bp: 0, category: 'Status', type: '???' },
    'Destiny Bond': { bp: 0, category: 'Status', type: 'Ghost' },
    Detect: { bp: 0, category: 'Status', type: 'Fighting', priority: 2 },
    Encore: { bp: 0, category: 'Status', type: 'Normal' },
    Endure: { bp: 0, category: 'Status', type: 'Normal', priority: 2 },
    Flail: { bp: 0, type: 'Normal' },
    Foresight: { bp: 0, category: 'Status', type: 'Normal' },
    'Future Sight': { bp: 80, type: 'Psychic' },
    'Heal Bell': { bp: 0, category: 'Status', type: 'Normal' },
    'Icy Wind': { bp: 55, type: 'Ice' },
    'Lock-On': { bp: 0, category: 'Status', type: 'Normal' },
    'Mind Reader': { bp: 0, category: 'Status', type: 'Normal' },
    'Mirror Coat': { bp: 0, type: 'Psychic' },
    Moonlight: { bp: 0, category: 'Status', type: 'Normal' },
    'Morning Sun': { bp: 0, category: 'Status', type: 'Normal' },
    Nightmare: { bp: 0, category: 'Status', type: 'Ghost' },
    Outrage: { bp: 90, type: 'Dragon' },
    'Powder Snow': { bp: 40, type: 'Ice' },
    Present: { bp: 0, type: 'Normal' },
    Protect: { bp: 0, category: 'Status', type: 'Normal', priority: 2 },
    'Psych Up': { bp: 0, category: 'Status', type: 'Normal' },
    Pursuit: { bp: 40, type: 'Dark' },
    'Rain Dance': { bp: 0, category: 'Status', type: 'Water' },
    Reversal: { bp: 0, type: 'Fighting' },
    Safeguard: { bp: 0, category: 'Status', type: 'Normal' },
    Sandstorm: { bp: 0, category: 'Status', type: 'Rock' },
    Sketch: { bp: 0, category: 'Status', type: 'Normal' },
    'Sleep Talk': { bp: 0, category: 'Status', type: 'Normal' },
    Spikes: { bp: 0, category: 'Status', type: 'Ground' },
    Spite: { bp: 0, category: 'Status', type: 'Ghost' },
    'Sunny Day': { bp: 0, category: 'Status', type: 'Fire' },
    Swagger: { bp: 0, category: 'Status', type: 'Normal' },
    'Sweet Scent': { bp: 0, category: 'Status', type: 'Normal' },
    Synthesis: { bp: 0, category: 'Status', type: 'Grass' },
    Thief: { bp: 40, type: 'Dark' },
    'Triple Kick': { bp: 10, type: 'Fighting', multihit: [1, 3] },
    Twister: { bp: 40, type: 'Dragon' },
    'Ancient Power': { bp: 60, type: 'Rock' },
    'Bone Rush': { bp: 25, type: 'Ground', multihit: [2, 5] },
    Crunch: { bp: 80, type: 'Dark' },
    'Feint Attack': { bp: 60, type: 'Dark' },
    'Giga Drain': { bp: 60, type: 'Grass', drain: [1, 2] },
    'Hidden Power': { bp: 0, type: 'Normal' },
    'Mean Look': { bp: 0, category: 'Status', type: 'Normal' },
    'Rapid Spin': { bp: 20, type: 'Normal' },
    'Rock Smash': { bp: 20, type: 'Fighting' },
    'Spider Web': { bp: 0, category: 'Status', type: 'Bug' },
    Whirlpool: { bp: 15, type: 'Water' },
    'Zap Cannon': { bp: 100, type: 'Electric' },
    'Cotton Spore': { bp: 0, category: 'Status', type: 'Grass' },
    'Extreme Speed': { bp: 80, type: 'Normal', priority: 1 },
    'Fury Cutter': { bp: 10, type: 'Bug' },
    Magnitude: { bp: 0, type: 'Ground' },
    'Milk Drink': { bp: 0, category: 'Status', type: 'Normal' },
    'Scary Face': { bp: 0, category: 'Status', type: 'Normal' },
    Charm: { bp: 0, category: 'Status', type: 'Normal' },
    'Hidden Power Bug': { bp: 70, type: 'Bug' },
    'Hidden Power Dark': { bp: 70, type: 'Dark' },
    'Hidden Power Dragon': { bp: 70, type: 'Dragon' },
    'Hidden Power Electric': { bp: 70, type: 'Electric' },
    'Hidden Power Fighting': { bp: 70, type: 'Fighting' },
    'Hidden Power Fire': { bp: 70, type: 'Fire' },
    'Hidden Power Flying': { bp: 70, type: 'Flying' },
    'Hidden Power Ghost': { bp: 70, type: 'Ghost' },
    'Hidden Power Grass': { bp: 70, type: 'Grass' },
    'Hidden Power Ground': { bp: 70, type: 'Ground' },
    'Hidden Power Ice': { bp: 70, type: 'Ice' },
    'Hidden Power Poison': { bp: 70, type: 'Poison' },
    'Hidden Power Psychic': { bp: 70, type: 'Psychic' },
    'Hidden Power Rock': { bp: 70, type: 'Rock' },
    'Hidden Power Steel': { bp: 70, type: 'Steel' },
    'Hidden Power Water': { bp: 70, type: 'Water' },
    'Perish Song': { bp: 0, category: 'Status', type: 'Normal' },
    Snore: { bp: 40, type: 'Normal' },
    'Sweet Kiss': { bp: 0, category: 'Status', type: 'Normal' },
    Rollout: { bp: 30, type: 'Rock' },
    Frustration: { bp: 0, type: 'Normal' },
    Return: { bp: 0, type: 'Normal' },
    'Sacred Fire': { bp: 100, type: 'Fire' },
    'Baton Pass': { bp: 0, category: 'Status', type: 'Normal' },
    'Dragon Breath': { bp: 60, type: 'Dragon' },
    'Dynamic Punch': { bp: 100, type: 'Fighting' },
    'False Swipe': { bp: 40, type: 'Normal' },
    'Flame Wheel': { bp: 60, type: 'Fire' },
    'Iron Tail': { bp: 100, type: 'Steel' },
    'Mach Punch': { bp: 40, type: 'Fighting', priority: 1 },
    Megahorn: { bp: 120, type: 'Bug' },
    'Metal Claw': { bp: 50, type: 'Steel' },
    'Mud-Slap': { bp: 20, type: 'Ground' },
    Octazooka: { bp: 65, type: 'Water' },
    'Pain Split': { bp: 0, category: 'Status', type: 'Normal' },
    'Shadow Ball': { bp: 80, type: 'Ghost' },
    'Sludge Bomb': { bp: 90, type: 'Poison' },
    Spark: { bp: 65, type: 'Electric' },
    'Steel Wing': { bp: 70, type: 'Steel' },
    'Vital Throw': { bp: 70, type: 'Fighting' },
};
const GSC = (0, util_1.extend)(true, {}, RBY, GSC_PATCH);
const ADV_PATCH = {
    Acid: { target: 'allAdjacentFoes' },
    'Ancient Power': { makesContact: true },
    Bide: { makesContact: true },
    Bind: { makesContact: true },
    Blizzard: { target: 'allAdjacentFoes' },
    Clamp: { makesContact: true },
    'Comet Punch': { makesContact: true },
    Counter: { makesContact: true },
    Crunch: { makesContact: true },
    Detect: { priority: 3 },
    Endure: { priority: 4 },
    Protect: { priority: 3 },
    Dig: { makesContact: true },
    'Double Kick': { makesContact: true },
    'Double Slap': { makesContact: true },
    Explosion: { target: 'allAdjacent' },
    Flail: { makesContact: true },
    Fly: { makesContact: true },
    'Fury Attack': { makesContact: true },
    'Fury Swipes': { makesContact: true },
    'High Jump Kick': { makesContact: true },
    'Jump Kick': { makesContact: true },
    'Leech Life': { makesContact: true },
    Outrage: { makesContact: true },
    'Petal Dance': { makesContact: true },
    Pursuit: { makesContact: true },
    Rage: { makesContact: true },
    'Rapid Spin': { makesContact: true },
    'Razor Wind': { target: 'allAdjacentFoes' },
    Reversal: { makesContact: true },
    'Rock Smash': { makesContact: true },
    'Self-Destruct': { target: 'allAdjacent' },
    'Skull Bash': { makesContact: true },
    Stomp: { makesContact: true },
    Struggle: { makesContact: true },
    Surf: { target: 'allAdjacentFoes' },
    Thief: { makesContact: true },
    Thrash: { makesContact: true },
    'Triple Kick': { makesContact: true, multihit: 3, multiaccuracy: true },
    'Vine Whip': { makesContact: true },
    Waterfall: { makesContact: true },
    Wrap: { makesContact: true },
    Crabhammer: { makesContact: true },
    'Double-Edge': { recoil: [1, 3], makesContact: true },
    Earthquake: { target: 'allAdjacent' },
    'Extreme Speed': { makesContact: true },
    'Fury Cutter': { makesContact: true },
    'Heal Bell': { isSound: true },
    Magnitude: { target: 'allAdjacent' },
    Roar: { isSound: true },
    Submission: { makesContact: true },
    Tackle: { makesContact: true },
    'Take Down': { makesContact: true },
    Twister: { target: 'allAdjacentFoes' },
    'Body Slam': { makesContact: true },
    Bubble: { target: 'allAdjacentFoes' },
    Growl: { isSound: true, target: 'allAdjacentFoes' },
    Lick: { makesContact: true },
    'Perish Song': { isSound: true },
    Screech: { isSound: true },
    Sing: { isSound: true },
    Snore: { isSound: true },
    'String Shot': { target: 'allAdjacentFoes' },
    Supersonic: { isSound: true },
    'Sweet Scent': { target: 'allAdjacentFoes' },
    Rollout: { makesContact: true },
    Constrict: { makesContact: true },
    'Dizzy Punch': { makesContact: true },
    Frustration: { makesContact: true },
    'Hyper Fang': { makesContact: true },
    'Karate Chop': { makesContact: true },
    'Low Kick': { bp: 0, makesContact: true },
    Return: { makesContact: true },
    'Rolling Kick': { makesContact: true },
    Bite: { makesContact: true },
    'Cross Chop': { makesContact: true },
    Cut: { makesContact: true },
    'Drill Peck': { makesContact: true },
    'Dynamic Punch': { makesContact: true },
    'False Swipe': { makesContact: true },
    'Fire Punch': { makesContact: true },
    'Flame Wheel': { makesContact: true },
    Guillotine: { makesContact: true },
    Headbutt: { makesContact: true },
    'Horn Attack': { makesContact: true },
    'Horn Drill': { makesContact: true },
    'Ice Punch': { makesContact: true },
    'Icy Wind': { target: 'allAdjacentFoes' },
    'Iron Tail': { makesContact: true },
    Leer: { target: 'allAdjacentFoes' },
    'Mach Punch': { makesContact: true },
    Megahorn: { makesContact: true },
    'Mega Kick': { makesContact: true },
    'Mega Punch': { makesContact: true },
    'Metal Claw': { makesContact: true },
    Peck: { makesContact: true },
    'Polar Flare': { target: 'allAdjacentFoes' },
    Pound: { makesContact: true },
    'Powder Snow': { target: 'allAdjacentFoes' },
    'Quick Attack': { makesContact: true },
    'Razor Leaf': { target: 'allAdjacentFoes' },
    'Rock Slide': { target: 'allAdjacentFoes' },
    Scratch: { makesContact: true },
    'Seismic Toss': { makesContact: true },
    'Shadow Strike': { makesContact: true },
    Slam: { makesContact: true },
    Slash: { makesContact: true },
    Spark: { makesContact: true },
    'Steel Wing': { makesContact: true },
    Strength: { makesContact: true },
    'Super Fang': { makesContact: true },
    Swift: { target: 'allAdjacentFoes' },
    'Tail Whip': { target: 'allAdjacentFoes' },
    'Thunder Punch': { makesContact: true },
    'Vise Grip': { makesContact: true },
    'Vital Throw': { makesContact: true },
    'Wing Attack': { makesContact: true },
    'Arm Thrust': {
        bp: 15,
        type: 'Fighting',
        multihit: [2, 5],
        makesContact: true,
    },
    Assist: { bp: 0, category: 'Status', type: 'Normal' },
    Astonish: { bp: 30, type: 'Ghost', makesContact: true },
    Block: { bp: 0, category: 'Status', type: 'Normal' },
    Bounce: { bp: 85, type: 'Flying', makesContact: true },
    'Bullet Seed': { bp: 10, type: 'Grass', multihit: [2, 5] },
    Camouflage: { bp: 0, category: 'Status', type: 'Normal' },
    Charge: { bp: 0, category: 'Status', type: 'Electric' },
    Covet: { bp: 40, type: 'Normal' },
    Dive: { bp: 60, type: 'Water', makesContact: true },
    'Doom Desire': { bp: 120, type: 'Steel' },
    Extrasensory: { bp: 80, type: 'Psychic' },
    'Fake Out': { bp: 40, type: 'Normal', priority: 1 },
    'Follow Me': { bp: 0, category: 'Status', type: 'Normal', priority: 3 },
    Hail: { bp: 0, category: 'Status', type: 'Ice' },
    'Icicle Spear': { bp: 10, type: 'Ice', multihit: [2, 5] },
    Ingrain: { bp: 0, category: 'Status', type: 'Grass' },
    'Knock Off': { bp: 20, type: 'Dark', makesContact: true },
    'Leaf Blade': { bp: 70, type: 'Grass', makesContact: true },
    'Magic Coat': { bp: 0, category: 'Status', type: 'Psychic', priority: 4 },
    Memento: { bp: 0, category: 'Status', type: 'Dark' },
    'Nature Power': { bp: 0, category: 'Status', type: 'Normal' },
    'Needle Arm': { bp: 60, type: 'Grass', makesContact: true },
    'Odor Sleuth': { bp: 0, category: 'Status', type: 'Normal' },
    Overheat: { bp: 140, type: 'Fire', self: { boosts: { spa: -2 } }, makesContact: true },
    Revenge: { bp: 60, type: 'Fighting', makesContact: true },
    'Rock Blast': { bp: 25, type: 'Rock', multihit: [2, 5] },
    'Role Play': { bp: 0, category: 'Status', type: 'Psychic' },
    'Sand Tomb': { bp: 15, type: 'Ground' },
    'Skill Swap': { bp: 0, category: 'Status', type: 'Psychic' },
    'Smelling Salts': { bp: 60, type: 'Normal', makesContact: true },
    'Spit Up': { bp: 0, type: 'Normal' },
    Stockpile: { bp: 0, category: 'Status', type: 'Normal' },
    Swallow: { bp: 0, category: 'Status', type: 'Normal' },
    Taunt: { bp: 0, category: 'Status', type: 'Dark' },
    'Teeter Dance': { bp: 0, category: 'Status', type: 'Normal', target: 'allAdjacent' },
    Tickle: { bp: 0, category: 'Status', type: 'Normal' },
    Trick: { bp: 0, category: 'Status', type: 'Psychic' },
    Uproar: { bp: 50, type: 'Normal', isSound: true },
    'Volt Tackle': { bp: 120, type: 'Electric', recoil: [1, 3], makesContact: true },
    'Weather Ball': { bp: 50, type: 'Normal' },
    Aromatherapy: { bp: 0, category: 'Status', type: 'Grass' },
    'Brick Break': { bp: 75, type: 'Fighting', makesContact: true },
    Endeavor: { bp: 0, type: 'Normal', makesContact: true },
    'Focus Punch': { bp: 150, type: 'Fighting', makesContact: true },
    Imprison: { bp: 0, category: 'Status', type: 'Psychic' },
    'Mud Sport': { bp: 0, category: 'Status', type: 'Ground' },
    Recycle: { bp: 0, category: 'Status', type: 'Normal' },
    'Secret Power': { bp: 70, type: 'Normal' },
    'Sky Uppercut': { bp: 85, type: 'Fighting', makesContact: true },
    'Slack Off': { bp: 0, category: 'Status', type: 'Normal' },
    Snatch: { bp: 0, category: 'Status', type: 'Dark', priority: 4 },
    'Tail Glow': { bp: 0, category: 'Status', type: 'Bug' },
    Torment: { bp: 0, category: 'Status', type: 'Dark' },
    'Water Sport': { bp: 0, category: 'Status', type: 'Water' },
    Wish: { bp: 0, category: 'Status', type: 'Normal' },
    'Air Cutter': { bp: 55, type: 'Flying', target: 'allAdjacentFoes' },
    Facade: { bp: 70, type: 'Normal', makesContact: true },
    'Grass Whistle': { bp: 0, category: 'Status', type: 'Grass', isSound: true },
    'Heat Wave': { bp: 100, type: 'Fire', target: 'allAdjacentFoes' },
    'Hyper Voice': { bp: 90, type: 'Normal', isSound: true, target: 'allAdjacentFoes' },
    'Metal Sound': { bp: 0, category: 'Status', type: 'Steel', isSound: true },
    'Meteor Mash': { bp: 100, type: 'Steel', makesContact: true },
    'Muddy Water': { bp: 95, type: 'Water', target: 'allAdjacentFoes' },
    'Poison Fang': { bp: 50, type: 'Poison', makesContact: true },
    'Rock Tomb': { bp: 50, type: 'Rock' },
    'Will-O-Wisp': { bp: 0, category: 'Status', type: 'Fire' },
    'Ice Ball': { bp: 30, type: 'Ice', makesContact: true },
    'Sheer Cold': { bp: 0, type: 'Ice' },
    Howl: { bp: 0, category: 'Status', type: 'Normal' },
    'Luster Purge': { bp: 70, type: 'Psychic' },
    'Mist Ball': { bp: 70, type: 'Psychic' },
    'Psycho Boost': { bp: 140, type: 'Psychic', self: { boosts: { spa: -2 } } },
    Refresh: { bp: 0, category: 'Status', type: 'Normal' },
    'Signal Beam': { bp: 75, type: 'Bug' },
    'Silver Wind': { bp: 60, type: 'Bug' },
    'Aerial Ace': { bp: 60, type: 'Flying', makesContact: true },
    'Blast Burn': { bp: 150, type: 'Fire' },
    'Blaze Kick': { bp: 85, type: 'Fire', makesContact: true },
    'Bulk Up': { bp: 0, category: 'Status', type: 'Fighting' },
    'Calm Mind': { bp: 0, category: 'Status', type: 'Psychic' },
    'Cosmic Power': { bp: 0, category: 'Status', type: 'Psychic' },
    'Crush Claw': { bp: 75, type: 'Normal', makesContact: true },
    'Dragon Claw': { bp: 80, type: 'Dragon', makesContact: true },
    'Dragon Dance': { bp: 0, category: 'Status', type: 'Dragon' },
    Eruption: { bp: 150, type: 'Fire', target: 'allAdjacentFoes' },
    'Fake Tears': { bp: 0, category: 'Status', type: 'Dark' },
    'Feather Dance': { bp: 0, category: 'Status', type: 'Flying' },
    Flatter: { bp: 0, category: 'Status', type: 'Dark' },
    'Frenzy Plant': { bp: 150, type: 'Grass' },
    Grudge: { bp: 0, category: 'Status', type: 'Ghost' },
    'Helping Hand': { bp: 0, category: 'Status', type: 'Normal', priority: 5 },
    'Hydro Cannon': { bp: 150, type: 'Water' },
    'Iron Defense': { bp: 0, category: 'Status', type: 'Steel' },
    'Magical Leaf': { bp: 60, type: 'Grass' },
    'Mud Shot': { bp: 55, type: 'Ground' },
    'Poison Tail': { bp: 50, type: 'Poison', makesContact: true },
    'Shadow Punch': { bp: 60, type: 'Ghost', makesContact: true },
    'Shock Wave': { bp: 60, type: 'Electric' },
    Superpower: { bp: 120, type: 'Fighting', self: { boosts: { atk: -1, def: -1 } }, makesContact: true },
    'Water Pulse': { bp: 60, type: 'Water' },
    'Water Spout': { bp: 150, type: 'Water', target: 'allAdjacentFoes' },
    Yawn: { bp: 0, category: 'Status', type: 'Normal' },
};
const ADV = (0, util_1.extend)(true, {}, GSC, ADV_PATCH);
const DPP_PATCH = {
    Absorb: { category: 'Special' },
    'Arm Thrust': { category: 'Physical' },
    Barrage: { category: 'Physical' },
    'Beat Up': { category: 'Physical' },
    Bide: { priority: 1, category: 'Physical' },
    Bind: { category: 'Physical' },
    'Bone Rush': { category: 'Physical' },
    Bonemerang: { category: 'Physical' },
    Bounce: { category: 'Physical' },
    'Brick Break': { category: 'Physical' },
    'Bullet Seed': { category: 'Physical' },
    Clamp: { category: 'Physical' },
    'Comet Punch': { isPunch: true, category: 'Physical' },
    Counter: { category: 'Physical' },
    Covet: { makesContact: true, category: 'Physical' },
    Crabhammer: { category: 'Physical' },
    Dig: { bp: 80, category: 'Physical' },
    Dive: { bp: 80, category: 'Physical' },
    'Doom Desire': { category: 'Special' },
    'Double-Edge': { category: 'Physical' },
    'Double Kick': { category: 'Physical' },
    'Double Slap': { category: 'Physical' },
    'Dream Eater': { category: 'Special' },
    Earthquake: { category: 'Physical' },
    Endeavor: { category: 'Physical' },
    Explosion: { category: 'Physical' },
    'Extreme Speed': { category: 'Physical' },
    'Fake Out': { makesContact: true, category: 'Physical' },
    'Fire Spin': { category: 'Special' },
    Flail: { category: 'Physical' },
    Fly: { bp: 90, category: 'Physical' },
    'Focus Punch': { isPunch: true, category: 'Physical' },
    'Fury Attack': { category: 'Physical' },
    'Fury Cutter': { category: 'Physical' },
    'Fury Swipes': { category: 'Physical' },
    'Future Sight': { category: 'Special' },
    'Giga Drain': { category: 'Special' },
    Gust: { category: 'Special' },
    'High Jump Kick': { bp: 100, category: 'Physical' },
    'Icicle Spear': { category: 'Physical' },
    'Jump Kick': { bp: 85, category: 'Physical' },
    'Knock Off': { category: 'Physical' },
    'Leech Life': { category: 'Physical' },
    Magnitude: { category: 'Physical' },
    'Mega Drain': { category: 'Special' },
    'Mirror Coat': { category: 'Special' },
    Outrage: { bp: 120, category: 'Physical' },
    'Petal Dance': { bp: 90, category: 'Special' },
    'Pin Missile': { category: 'Physical' },
    Psywave: { category: 'Special' },
    Pursuit: { category: 'Physical' },
    'Rapid Spin': { category: 'Physical' },
    'Razor Wind': { category: 'Special' },
    Revenge: { category: 'Physical' },
    Reversal: { category: 'Physical' },
    'Rock Blast': { category: 'Physical' },
    'Sand Tomb': { category: 'Physical' },
    'Secret Power': { category: 'Physical' },
    'Self-Destruct': { category: 'Physical' },
    'Sky Uppercut': { isPunch: true, category: 'Physical' },
    'Smelling Salts': { category: 'Physical' },
    'Solar Beam': { category: 'Special' },
    'Spike Cannon': { category: 'Physical' },
    'Spit Up': { category: 'Special' },
    Stomp: { category: 'Physical' },
    Struggle: { category: 'Physical', struggleRecoil: true },
    Submission: { category: 'Physical' },
    Surf: { target: 'allAdjacent', category: 'Special' },
    Tackle: { category: 'Physical' },
    'Take Down': { category: 'Physical' },
    Thief: { category: 'Physical' },
    Thrash: { category: 'Physical' },
    Thunder: { category: 'Special' },
    'Triple Kick': { category: 'Physical' },
    Twineedle: { category: 'Physical' },
    Twister: { category: 'Special' },
    Uproar: { category: 'Special' },
    'Volt Tackle': { category: 'Physical' },
    Whirlpool: { category: 'Special' },
    Wrap: { category: 'Physical' },
    'Air Cutter': { category: 'Special' },
    Blizzard: { category: 'Special' },
    'Body Slam': { category: 'Physical' },
    Bubble: { category: 'Special' },
    Extrasensory: { category: 'Special' },
    Facade: { category: 'Physical' },
    'Fire Blast': { category: 'Special' },
    Flamethrower: { category: 'Special' },
    'Heat Wave': { category: 'Special' },
    'Hidden Power': { category: 'Special' },
    'Hidden Power Bug': { category: 'Special' },
    'Hidden Power Dark': { category: 'Special' },
    'Hidden Power Dragon': { category: 'Special' },
    'Hidden Power Electric': { category: 'Special' },
    'Hidden Power Fighting': { category: 'Special' },
    'Hidden Power Fire': { category: 'Special' },
    'Hidden Power Flying': { category: 'Special' },
    'Hidden Power Ghost': { category: 'Special' },
    'Hidden Power Grass': { category: 'Special' },
    'Hidden Power Ground': { category: 'Special' },
    'Hidden Power Ice': { category: 'Special' },
    'Hidden Power Poison': { category: 'Special' },
    'Hidden Power Psychic': { category: 'Special' },
    'Hidden Power Rock': { category: 'Special' },
    'Hidden Power Steel': { category: 'Special' },
    'Hidden Power Water': { category: 'Special' },
    'Hydro Pump': { category: 'Special' },
    'Hyper Voice': { category: 'Special' },
    'Ice Beam': { category: 'Special' },
    Lick: { category: 'Physical' },
    'Meteor Mash': { isPunch: true, category: 'Physical' },
    'Muddy Water': { category: 'Special' },
    Overheat: { category: 'Special', makesContact: false },
    'Poison Fang': { isBite: true, category: 'Physical' },
    'Rock Tomb': { category: 'Physical' },
    'Skull Bash': { category: 'Physical' },
    Smog: { category: 'Special' },
    Snore: { category: 'Special' },
    Thunderbolt: { category: 'Special' },
    'Vine Whip': { category: 'Physical' },
    'Weather Ball': { category: 'Special' },
    'Ice Ball': { category: 'Physical' },
    Rollout: { category: 'Physical' },
    'Sheer Cold': { category: 'Special' },
    Aeroblast: { category: 'Special' },
    'Bone Club': { category: 'Physical' },
    Constrict: { category: 'Physical' },
    'Dizzy Punch': { isPunch: true, category: 'Physical' },
    'Dragon Rage': { category: 'Special' },
    'Egg Bomb': { category: 'Physical' },
    'Feint Attack': { makesContact: true, category: 'Physical' },
    Frustration: { category: 'Physical' },
    'Hyper Fang': { isBite: true, category: 'Physical' },
    'Karate Chop': { category: 'Physical' },
    'Low Kick': { category: 'Physical' },
    'Luster Purge': { category: 'Special' },
    'Mist Ball': { category: 'Special' },
    'Needle Arm': { category: 'Physical' },
    'Psycho Boost': { category: 'Special' },
    Rage: { category: 'Physical' },
    Return: { category: 'Physical' },
    'Rolling Kick': { category: 'Physical' },
    'Sacred Fire': { category: 'Physical' },
    'Signal Beam': { category: 'Special' },
    'Silver Wind': { category: 'Special' },
    'Sonic Boom': { category: 'Special' },
    Acid: { category: 'Special' },
    'Aerial Ace': { category: 'Physical' },
    'Ancient Power': { category: 'Special', makesContact: false },
    Astonish: { category: 'Physical' },
    'Aurora Beam': { category: 'Special' },
    Bite: { isBite: true, category: 'Physical' },
    'Blast Burn': { category: 'Special' },
    'Blaze Kick': { category: 'Physical' },
    'Bubble Beam': { category: 'Special' },
    Confusion: { category: 'Special' },
    'Cross Chop': { category: 'Physical' },
    Crunch: { isBite: true, category: 'Physical' },
    'Crush Claw': { category: 'Physical' },
    Cut: { category: 'Physical' },
    'Dragon Breath': { category: 'Special' },
    'Dragon Claw': { category: 'Physical' },
    'Drill Peck': { category: 'Physical' },
    'Dynamic Punch': { isPunch: true, category: 'Physical' },
    Ember: { category: 'Special' },
    Eruption: { category: 'Special' },
    'False Swipe': { category: 'Physical' },
    'Fire Punch': { isPunch: true, category: 'Physical' },
    Fissure: { category: 'Physical' },
    'Flame Wheel': { category: 'Physical' },
    'Frenzy Plant': { category: 'Special' },
    Guillotine: { category: 'Physical' },
    Headbutt: { category: 'Physical' },
    'Horn Attack': { category: 'Physical' },
    'Horn Drill': { category: 'Physical' },
    'Hydro Cannon': { category: 'Special' },
    'Hyper Beam': { category: 'Special' },
    'Ice Punch': { isPunch: true, category: 'Physical' },
    'Icy Wind': { category: 'Special' },
    'Iron Tail': { category: 'Physical' },
    'Leaf Blade': { bp: 90, category: 'Physical' },
    'Mach Punch': { isPunch: true, category: 'Physical' },
    'Magical Leaf': { category: 'Special' },
    Megahorn: { category: 'Physical' },
    'Mega Kick': { category: 'Physical' },
    'Mega Punch': { isPunch: true, category: 'Physical' },
    'Metal Claw': { category: 'Physical' },
    'Mud Shot': { category: 'Special' },
    'Mud-Slap': { category: 'Special' },
    'Night Shade': { category: 'Special' },
    Octazooka: { category: 'Special' },
    'Paleo Wave': { category: 'Special' },
    'Pay Day': { category: 'Physical' },
    Peck: { category: 'Physical' },
    'Poison Sting': { category: 'Physical' },
    'Poison Tail': { category: 'Physical' },
    'Polar Flare': { category: 'Special' },
    Pound: { category: 'Physical' },
    'Powder Snow': { category: 'Special' },
    Present: { category: 'Physical' },
    Psybeam: { category: 'Special' },
    Psychic: { category: 'Special' },
    'Quick Attack': { category: 'Physical' },
    'Razor Leaf': { category: 'Physical' },
    'Rock Slide': { category: 'Physical' },
    'Rock Smash': { bp: 40, category: 'Physical' },
    'Rock Throw': { category: 'Physical' },
    Scratch: { category: 'Physical' },
    'Seismic Toss': { category: 'Physical' },
    'Shadow Ball': { category: 'Special' },
    'Shadow Punch': { isPunch: true, category: 'Physical' },
    'Shadow Strike': { category: 'Physical' },
    'Shock Wave': { category: 'Special' },
    'Sky Attack': { category: 'Physical' },
    Slam: { category: 'Physical' },
    Slash: { category: 'Physical' },
    Sludge: { category: 'Special' },
    'Sludge Bomb': { category: 'Special' },
    Spark: { category: 'Physical' },
    'Steel Wing': { category: 'Physical' },
    Strength: { category: 'Physical' },
    'Super Fang': { category: 'Physical' },
    Superpower: { category: 'Physical' },
    Swift: { category: 'Special' },
    'Thunder Punch': { isPunch: true, category: 'Physical' },
    'Thunder Shock': { category: 'Special' },
    'Tri Attack': { category: 'Special' },
    'Vise Grip': { category: 'Physical' },
    'Vital Throw': { category: 'Physical' },
    Waterfall: { category: 'Physical' },
    'Water Gun': { category: 'Special' },
    'Water Pulse': { category: 'Special' },
    'Water Spout': { category: 'Special' },
    'Wing Attack': { category: 'Physical' },
    'Zap Cannon': { bp: 120, category: 'Special' },
    Acupressure: { bp: 0, type: 'Normal' },
    'Aqua Ring': { bp: 0, type: 'Water' },
    Assurance: {
        bp: 50,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
    },
    Avalanche: {
        bp: 60,
        type: 'Ice',
        makesContact: true,
        category: 'Physical',
    },
    'Brave Bird': {
        bp: 120,
        type: 'Flying',
        recoil: [1, 3],
        makesContact: true,
        category: 'Physical',
    },
    'Bug Bite': {
        bp: 60,
        type: 'Bug',
        makesContact: true,
        category: 'Physical',
    },
    Chatter: { bp: 60, type: 'Flying', isSound: true, category: 'Special' },
    Copycat: { bp: 0, type: 'Normal' },
    'Crush Grip': {
        bp: 0,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
    },
    Defog: { bp: 0, type: 'Flying' },
    'Double Hit': {
        bp: 35,
        type: 'Normal',
        multihit: 2,
        makesContact: true,
        category: 'Physical',
    },
    'Drain Punch': {
        bp: 60,
        type: 'Fighting',
        drain: [1, 2],
        makesContact: true,
        isPunch: true,
        category: 'Physical',
    },
    Embargo: { bp: 0, type: 'Dark' },
    Feint: {
        bp: 50,
        type: 'Normal',
        priority: 2,
        breaksProtect: true,
        category: 'Physical',
    },
    'Fire Fang': {
        bp: 65,
        type: 'Fire',
        makesContact: true,
        isBite: true,
        category: 'Physical',
    },
    'Flare Blitz': {
        bp: 120,
        type: 'Fire',
        recoil: [1, 3],
        makesContact: true,
        category: 'Physical',
    },
    Fling: { bp: 0, type: 'Dark', category: 'Physical' },
    Gravity: { bp: 0, type: 'Psychic' },
    'Head Smash': {
        bp: 150,
        type: 'Rock',
        recoil: [1, 2],
        makesContact: true,
        category: 'Physical',
    },
    'Heal Block': { bp: 0, type: 'Psychic', target: 'allAdjacentFoes' },
    'Healing Wish': { bp: 0, type: 'Psychic' },
    'Heal Order': { bp: 0, type: 'Bug' },
    'Last Resort': {
        bp: 130,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
    },
    'Lucky Chant': { bp: 0, type: 'Normal' },
    'Lunar Dance': { bp: 0, type: 'Psychic' },
    'Magma Storm': { bp: 120, type: 'Fire', category: 'Special' },
    'Magnet Rise': { bp: 0, type: 'Electric' },
    'Me First': { bp: 0, type: 'Normal' },
    'Metal Burst': { bp: 0, type: 'Steel', category: 'Physical' },
    'Miracle Eye': { bp: 0, type: 'Psychic' },
    'Natural Gift': { bp: 0, type: 'Normal', category: 'Physical' },
    Payback: {
        bp: 50,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
    },
    Pluck: {
        bp: 60,
        type: 'Flying',
        makesContact: true,
        category: 'Physical',
    },
    'Power Trick': { bp: 0, type: 'Psychic' },
    Roost: { bp: 0, type: 'Flying' },
    'Stealth Rock': { bp: 0, type: 'Rock' },
    'Sucker Punch': {
        bp: 80,
        type: 'Dark',
        priority: 1,
        makesContact: true,
        category: 'Physical',
    },
    Switcheroo: { bp: 0, type: 'Dark' },
    Tailwind: { bp: 0, type: 'Flying' },
    'Toxic Spikes': { bp: 0, type: 'Poison' },
    'Trick Room': { bp: 0, type: 'Psychic' },
    'U-turn': {
        bp: 70,
        type: 'Bug',
        makesContact: true,
        category: 'Physical',
    },
    'Wake-Up Slap': {
        bp: 60,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
    },
    'Wood Hammer': {
        bp: 120,
        type: 'Grass',
        recoil: [1, 3],
        makesContact: true,
        category: 'Physical',
    },
    'Worry Seed': { bp: 0, type: 'Grass' },
    'Wring Out': {
        bp: 0,
        type: 'Normal',
        makesContact: true,
        category: 'Special',
    },
    'Air Slash': { bp: 75, type: 'Flying', category: 'Special' },
    'Aura Sphere': { bp: 90, type: 'Fighting', category: 'Special' },
    'Bug Buzz': { bp: 90, type: 'Bug', isSound: true, category: 'Special' },
    'Draco Meteor': { bp: 140, type: 'Dragon', self: { boosts: { spa: -2 } }, category: 'Special' },
    'Dragon Pulse': { bp: 90, type: 'Dragon', category: 'Special' },
    'Dragon Rush': {
        bp: 100,
        type: 'Dragon',
        makesContact: true,
        category: 'Physical',
    },
    'Energy Ball': { bp: 80, type: 'Grass', category: 'Special' },
    'Gunk Shot': { bp: 120, type: 'Poison', category: 'Physical' },
    'Gyro Ball': {
        bp: 0,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
    },
    'Leaf Storm': { bp: 140, type: 'Grass', self: { boosts: { spa: -2 } }, category: 'Special' },
    'Power Gem': { bp: 70, type: 'Rock', category: 'Special' },
    'Psycho Shift': { bp: 0, type: 'Psychic' },
    'Shadow Force': {
        bp: 120,
        type: 'Ghost',
        breaksProtect: true,
        makesContact: true,
        category: 'Physical',
    },
    'Dark Void': { bp: 0, type: 'Dark', target: 'allAdjacentFoes' },
    'Gastro Acid': { bp: 0, type: 'Poison' },
    Captivate: { bp: 0, type: 'Normal', target: 'allAdjacentFoes' },
    'Grass Knot': {
        bp: 0,
        type: 'Grass',
        makesContact: true,
        category: 'Special',
    },
    'Heart Swap': { bp: 0, type: 'Psychic' },
    Judgment: { bp: 100, type: 'Normal', category: 'Special' },
    'Magnet Bomb': { bp: 60, type: 'Steel', category: 'Physical' },
    'Mirror Shot': { bp: 65, type: 'Steel', category: 'Special' },
    'Mud Bomb': { bp: 65, type: 'Ground', category: 'Special' },
    'Ominous Wind': { bp: 60, type: 'Ghost', category: 'Special' },
    Punishment: {
        bp: 0,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
    },
    'Roar of Time': { bp: 150, type: 'Dragon', category: 'Special' },
    'Rock Climb': {
        bp: 90,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
    },
    'Seed Flare': { bp: 120, type: 'Grass', category: 'Special' },
    'Spacial Rend': { bp: 100, type: 'Dragon', category: 'Special' },
    'Trump Card': {
        bp: 0,
        type: 'Normal',
        makesContact: true,
        category: 'Special',
    },
    'Aqua Jet': {
        bp: 40,
        type: 'Water',
        priority: 1,
        makesContact: true,
        category: 'Physical',
    },
    'Aqua Tail': {
        bp: 90,
        type: 'Water',
        makesContact: true,
        category: 'Physical',
    },
    'Attack Order': { bp: 90, type: 'Bug', category: 'Physical' },
    Brine: { bp: 65, type: 'Water', category: 'Special' },
    'Bullet Punch': {
        bp: 40,
        type: 'Steel',
        priority: 1,
        makesContact: true,
        isPunch: true,
        category: 'Physical',
    },
    'Charge Beam': { bp: 50, type: 'Electric', category: 'Special' },
    'Close Combat': {
        bp: 120,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
    },
    'Cross Poison': {
        bp: 70,
        type: 'Poison',
        makesContact: true,
        category: 'Physical',
    },
    'Dark Pulse': { bp: 80, type: 'Dark', category: 'Special' },
    'Defend Order': { bp: 0, type: 'Bug' },
    Discharge: {
        bp: 80,
        type: 'Electric',
        target: 'allAdjacent',
        category: 'Special',
    },
    'Earth Power': { bp: 90, type: 'Ground', category: 'Special' },
    'Flash Cannon': { bp: 80, type: 'Steel', category: 'Special' },
    'Focus Blast': { bp: 120, type: 'Fighting', category: 'Special' },
    'Force Palm': {
        bp: 60,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
    },
    'Giga Impact': {
        bp: 150,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
    },
    'Guard Swap': { bp: 0, type: 'Psychic' },
    'Hammer Arm': {
        bp: 100,
        type: 'Fighting',
        makesContact: true,
        isPunch: true,
        category: 'Physical',
    },
    'Ice Fang': {
        bp: 65,
        type: 'Ice',
        makesContact: true,
        isBite: true,
        category: 'Physical',
    },
    'Ice Shard': { bp: 40, type: 'Ice', priority: 1, category: 'Physical' },
    'Iron Head': {
        bp: 80,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
    },
    'Lava Plume': {
        bp: 80,
        type: 'Fire',
        target: 'allAdjacent',
        category: 'Special',
    },
    'Nasty Plot': { bp: 0, type: 'Dark' },
    'Night Slash': {
        bp: 70,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
    },
    'Poison Jab': {
        bp: 80,
        type: 'Poison',
        makesContact: true,
        category: 'Physical',
    },
    'Power Swap': { bp: 0, type: 'Psychic' },
    'Power Whip': {
        bp: 120,
        type: 'Grass',
        makesContact: true,
        category: 'Physical',
    },
    'Psycho Cut': { bp: 70, type: 'Psychic', category: 'Physical' },
    'Rock Polish': { bp: 0, type: 'Rock' },
    'Rock Wrecker': { bp: 150, type: 'Rock', category: 'Physical' },
    'Seed Bomb': { bp: 80, type: 'Grass', category: 'Physical' },
    'Shadow Claw': {
        bp: 70,
        type: 'Ghost',
        makesContact: true,
        category: 'Physical',
    },
    'Shadow Sneak': {
        bp: 40,
        type: 'Ghost',
        priority: 1,
        makesContact: true,
        category: 'Physical',
    },
    'Stone Edge': { bp: 100, type: 'Rock', category: 'Physical' },
    'Thunder Fang': {
        bp: 65,
        type: 'Electric',
        makesContact: true,
        isBite: true,
        category: 'Physical',
    },
    'Vacuum Wave': {
        bp: 40,
        type: 'Fighting',
        priority: 1,
        category: 'Special',
    },
    'X-Scissor': {
        bp: 80,
        type: 'Bug',
        makesContact: true,
        category: 'Physical',
    },
    'Zen Headbutt': {
        bp: 80,
        type: 'Psychic',
        makesContact: true,
        category: 'Physical',
    },
};
const DPP = (0, util_1.extend)(true, {}, ADV, DPP_PATCH);
const BW_PATCH = {
    'Air Slash': { secondaries: true },
    Blizzard: { secondaries: true },
    'Body Slam': { secondaries: true },
    Bounce: { secondaries: true },
    Bubble: { secondaries: true },
    'Brave Bird': { recoil: [33, 100] },
    'Bug Buzz': { secondaries: true },
    Chatter: { secondaries: true },
    Covet: { bp: 60 },
    'Dragon Rush': { secondaries: true },
    'Drain Punch': { bp: 75 },
    'Energy Ball': { secondaries: true },
    Extrasensory: { secondaries: true },
    Feint: { bp: 30 },
    Detect: { priority: 4 },
    'Double-Edge': { recoil: [33, 100] },
    Protect: { priority: 4 },
    'Fire Blast': { secondaries: true },
    'Fire Spin': { bp: 35 },
    Flamethrower: { secondaries: true },
    'Fury Cutter': { bp: 20 },
    'Future Sight': { bp: 100, type: 'Psychic' },
    'Giga Drain': { bp: 75 },
    'Gunk Shot': { secondaries: true },
    'Heat Wave': { secondaries: true },
    'Ice Beam': { secondaries: true },
    Lick: { secondaries: true },
    'Meteor Mash': { secondaries: true },
    'Muddy Water': { secondaries: true },
    Overheat: {},
    'Poison Fang': { secondaries: true },
    'Poison Gas': { target: 'allAdjacentFoes' },
    'Rock Tomb': { secondaries: true },
    'Sand Tomb': { bp: 35 },
    'Secret Power': { secondaries: true },
    Smog: { secondaries: true },
    Snore: { secondaries: true },
    Stomp: { secondaries: true },
    Thunder: { secondaries: true },
    Thunderbolt: { secondaries: true },
    Uproar: { bp: 90 },
    Whirlpool: { bp: 35 },
    'Petal Dance': { bp: 120 },
    Tackle: { bp: 50 },
    Thrash: { bp: 120 },
    'Bone Club': { secondaries: true },
    Constrict: { secondaries: true },
    'Dizzy Punch': { secondaries: true },
    'Hyper Fang': { secondaries: true },
    'Jump Kick': { bp: 100 },
    'Luster Purge': { secondaries: true },
    'Mirror Shot': { secondaries: true },
    'Mist Ball': { secondaries: true },
    'Mud Bomb': { secondaries: true },
    'Needle Arm': { secondaries: true },
    'Ominous Wind': { secondaries: true },
    'Rock Climb': { secondaries: true },
    'Rolling Kick': { secondaries: true },
    'Sacred Fire': { secondaries: true },
    'Seed Flare': { secondaries: true },
    'Signal Beam': { secondaries: true },
    'Silver Wind': { secondaries: true },
    Twineedle: { secondaries: true },
    Acid: { secondaries: true },
    'Ancient Power': { secondaries: true },
    Astonish: { secondaries: true },
    'Aurora Beam': { secondaries: true },
    'Beat Up': { bp: 0 },
    Bite: { secondaries: true },
    'Blaze Kick': { secondaries: true },
    'Bubble Beam': { secondaries: true },
    'Bullet Seed': { bp: 25 },
    'Charge Beam': { secondaries: true },
    Confusion: { secondaries: true },
    'Cross Poison': { secondaries: true },
    Crunch: { secondaries: true },
    'Crush Claw': { secondaries: true },
    Curse: { type: 'Ghost' },
    'Dark Pulse': { secondaries: true },
    Discharge: { secondaries: true },
    'Doom Desire': { bp: 140 },
    'Dragon Breath': { secondaries: true },
    'Dynamic Punch': { secondaries: true },
    'Earth Power': { secondaries: true },
    'Extreme Speed': { priority: 2 },
    Ember: { secondaries: true },
    'Fake Out': { secondaries: true, priority: 3 },
    'Fire Fang': { secondaries: true },
    'Fire Punch': { secondaries: true },
    'Flame Wheel': { secondaries: true },
    'Flare Blitz': { secondaries: true, recoil: [33, 100] },
    'Flash Cannon': { secondaries: true },
    'Focus Blast': { secondaries: true },
    'Force Palm': { secondaries: true },
    Headbutt: { secondaries: true },
    'High Jump Kick': { bp: 130 },
    'Ice Fang': { secondaries: true },
    'Ice Punch': { secondaries: true },
    'Icicle Spear': { bp: 25 },
    'Icy Wind': { secondaries: true },
    'Iron Head': { secondaries: true },
    'Iron Tail': { secondaries: true },
    'Last Resort': { bp: 140 },
    'Lava Plume': { secondaries: true },
    'Metal Claw': { secondaries: true },
    'Mud Shot': { secondaries: true },
    'Mud-Slap': { secondaries: true },
    Octazooka: { secondaries: true },
    'Paleo Wave': { secondaries: true },
    'Poison Jab': { secondaries: true },
    'Poison Sting': { secondaries: true },
    'Poison Tail': { secondaries: true },
    'Polar Flare': { secondaries: true },
    'Powder Snow': { secondaries: true },
    Psybeam: { secondaries: true },
    Psychic: { secondaries: true },
    'Rock Slide': { secondaries: true },
    'Rock Smash': { secondaries: true },
    'Shadow Ball': { secondaries: true },
    'Shadow Strike': { secondaries: true },
    'Sky Attack': { secondaries: true },
    Sludge: { secondaries: true },
    'Sludge Bomb': { secondaries: true },
    Spark: { secondaries: true },
    'Steel Wing': { secondaries: true },
    'Thunder Fang': { secondaries: true },
    'Thunder Punch': { secondaries: true },
    'Thunder Shock': { secondaries: true },
    'Tri Attack': { secondaries: true },
    Twister: { secondaries: true },
    'Volt Tackle': { secondaries: true, recoil: [33, 100] },
    'Wood Hammer': { recoil: [33, 100] },
    Waterfall: { secondaries: true },
    'Water Pulse': { secondaries: true },
    'Zap Cannon': { secondaries: true },
    'Zen Headbutt': { secondaries: true },
    Autotomize: { bp: 0, type: 'Steel' },
    Bestow: { bp: 0, type: 'Normal' },
    'Echoed Voice': { bp: 40, type: 'Normal', isSound: true, category: 'Special' },
    'Electro Ball': { bp: 0, type: 'Electric', category: 'Special' },
    Entrainment: { bp: 0, type: 'Normal' },
    'Final Gambit': {
        bp: 0,
        type: 'Fighting',
        makesContact: true,
        category: 'Special',
    },
    'Fire Pledge': { bp: 50, type: 'Fire', category: 'Special' },
    'Frost Breath': { bp: 40, type: 'Ice', willCrit: true, category: 'Special' },
    'Grass Pledge': { bp: 50, type: 'Grass', category: 'Special' },
    'Heal Pulse': { bp: 0, type: 'Psychic' },
    'Heat Crash': {
        bp: 0,
        type: 'Fire',
        makesContact: true,
        category: 'Physical',
    },
    Hex: { bp: 50, type: 'Ghost', category: 'Special' },
    'Horn Leech': {
        bp: 75,
        type: 'Grass',
        drain: [1, 2],
        makesContact: true,
        category: 'Physical',
    },
    Hurricane: {
        bp: 120,
        type: 'Flying',
        category: 'Special',
        secondaries: true,
    },
    Incinerate: { bp: 30, type: 'Fire', target: 'allAdjacentFoes', category: 'Special' },
    'Low Sweep': {
        bp: 60,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    'Magic Room': { bp: 0, type: 'Psychic' },
    'Quick Guard': { bp: 0, type: 'Fighting', priority: 3 },
    'Rage Powder': { bp: 0, type: 'Bug', priority: 3 },
    'Relic Song': {
        bp: 75,
        type: 'Normal',
        isSound: true,
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
    },
    Round: { bp: 60, type: 'Normal', isSound: true, category: 'Special' },
    'Sacred Sword': {
        bp: 90,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
        ignoreDefensive: true,
    },
    Scald: {
        bp: 80,
        type: 'Water',
        category: 'Special',
        secondaries: true,
    },
    'Simple Beam': { bp: 0, type: 'Normal' },
    'Sky Drop': {
        bp: 60,
        type: 'Flying',
        makesContact: true,
        category: 'Physical',
    },
    Snarl: {
        bp: 55,
        type: 'Dark',
        isSound: true,
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
    },
    Soak: { bp: 0, type: 'Water' },
    Steamroller: {
        bp: 65,
        type: 'Bug',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    'Storm Throw': {
        bp: 40,
        type: 'Fighting',
        willCrit: true,
        makesContact: true,
        category: 'Physical',
    },
    'Struggle Bug': {
        bp: 30,
        type: 'Bug',
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
    },
    Synchronoise: {
        bp: 70,
        type: 'Psychic',
        target: 'allAdjacent',
        category: 'Special',
    },
    'Techno Blast': { bp: 85, type: 'Normal', category: 'Special' },
    Telekinesis: { bp: 0, type: 'Psychic' },
    'Water Pledge': { bp: 50, type: 'Water', category: 'Special' },
    'Wide Guard': { bp: 0, type: 'Rock', priority: 3 },
    'Wonder Room': { bp: 0, type: 'Psychic' },
    'Ally Switch': { bp: 0, type: 'Psychic', priority: 1 },
    'Flame Burst': { bp: 70, type: 'Fire', category: 'Special' },
    'Heavy Slam': {
        bp: 0,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
    },
    'Reflect Type': { bp: 0, type: 'Normal' },
    'Volt Switch': { bp: 70, type: 'Electric', category: 'Special' },
    'Chip Away': {
        bp: 70,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
        ignoreDefensive: true,
    },
    'Fiery Dance': {
        bp: 80,
        type: 'Fire',
        category: 'Special',
        secondaries: true,
    },
    'Head Charge': {
        bp: 120,
        type: 'Normal',
        recoil: [1, 4],
        makesContact: true,
        category: 'Physical',
    },
    'Heart Stamp': {
        bp: 60,
        type: 'Psychic',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    Quash: { bp: 0, type: 'Dark' },
    'Searing Shot': {
        bp: 100,
        type: 'Fire',
        target: 'allAdjacent',
        category: 'Special',
        secondaries: true,
    },
    'Acid Spray': {
        bp: 40,
        type: 'Poison',
        category: 'Special',
        secondaries: true,
    },
    Acrobatics: {
        bp: 55,
        type: 'Flying',
        makesContact: true,
        category: 'Physical',
    },
    'After You': { bp: 0, type: 'Normal' },
    'Blue Flare': {
        bp: 130,
        type: 'Fire',
        category: 'Special',
        secondaries: true,
    },
    'Bolt Strike': {
        bp: 130,
        type: 'Electric',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    Bulldoze: {
        bp: 60,
        type: 'Ground',
        target: 'allAdjacent',
        category: 'Physical',
        secondaries: true,
    },
    'Circle Throw': {
        bp: 60,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
    },
    'Clear Smog': { bp: 50, type: 'Poison', category: 'Special' },
    Coil: { bp: 0, type: 'Poison' },
    'Cotton Guard': { bp: 0, type: 'Grass' },
    'Dragon Tail': {
        bp: 60,
        type: 'Dragon',
        makesContact: true,
        category: 'Physical',
    },
    'Drill Run': {
        bp: 80,
        type: 'Ground',
        makesContact: true,
        category: 'Physical',
    },
    'Dual Chop': {
        bp: 40,
        type: 'Dragon',
        multihit: 2,
        makesContact: true,
        category: 'Physical',
    },
    Electroweb: {
        bp: 55,
        type: 'Electric',
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
    },
    'Flame Charge': {
        bp: 50,
        type: 'Fire',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    'Foul Play': {
        bp: 95,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
        overrideOffensivePokemon: 'target',
    },
    'Freeze Shock': {
        bp: 140,
        type: 'Ice',
        category: 'Physical',
        secondaries: true,
    },
    'Fusion Bolt': { bp: 100, type: 'Electric', category: 'Physical' },
    'Fusion Flare': { bp: 100, type: 'Fire', category: 'Special' },
    'Gear Grind': {
        bp: 50,
        type: 'Steel',
        multihit: 2,
        makesContact: true,
        category: 'Physical',
    },
    Glaciate: {
        bp: 65,
        type: 'Ice',
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
    },
    'Guard Split': { bp: 0, type: 'Psychic' },
    'Hone Claws': { bp: 0, type: 'Dark' },
    'Ice Burn': {
        bp: 140,
        type: 'Ice',
        category: 'Special',
        secondaries: true,
    },
    'Icicle Crash': {
        bp: 85,
        type: 'Ice',
        category: 'Physical',
        secondaries: true,
    },
    Inferno: {
        bp: 100,
        type: 'Fire',
        category: 'Special',
        secondaries: true,
    },
    'Leaf Tornado': {
        bp: 65,
        type: 'Grass',
        category: 'Special',
        secondaries: true,
    },
    'Night Daze': {
        bp: 85,
        type: 'Dark',
        category: 'Special',
        secondaries: true,
    },
    'Power Split': { bp: 0, type: 'Psychic' },
    Psyshock: {
        bp: 80,
        type: 'Psychic',
        category: 'Special',
        overrideDefensiveStat: 'def',
    },
    Psystrike: {
        bp: 100,
        type: 'Psychic',
        category: 'Special',
        overrideDefensiveStat: 'def',
    },
    'Quiver Dance': { bp: 0, type: 'Bug' },
    'Razor Shell': {
        bp: 75,
        type: 'Water',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    Retaliate: {
        bp: 70,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
    },
    'Secret Sword': {
        bp: 85,
        type: 'Fighting',
        category: 'Special',
        overrideDefensiveStat: 'def',
    },
    'Shell Smash': { bp: 0, type: 'Normal' },
    'Shift Gear': { bp: 0, type: 'Steel' },
    'Sludge Wave': {
        bp: 95,
        type: 'Poison',
        target: 'allAdjacent',
        category: 'Special',
        secondaries: true,
    },
    'Smack Down': { bp: 50, type: 'Rock', category: 'Physical' },
    'Stored Power': { bp: 20, type: 'Psychic', category: 'Special' },
    'Tail Slap': {
        bp: 25,
        type: 'Normal',
        multihit: [2, 5],
        makesContact: true,
        category: 'Physical',
    },
    'V-create': {
        bp: 180,
        type: 'Fire',
        makesContact: true,
        category: 'Physical',
    },
    Venoshock: { bp: 65, type: 'Poison', category: 'Special' },
    'Wild Charge': {
        bp: 90,
        type: 'Electric',
        recoil: [1, 4],
        makesContact: true,
        category: 'Physical',
    },
    'Work Up': { bp: 0, type: 'Normal' },
};
const BW = (0, util_1.extend)(true, {}, DPP, BW_PATCH);
delete BW['Faint Attack'];
const XY_PATCH = {
    'Ice Ball': { isBullet: true },
    'Knock Off': { bp: 65 },
    Thief: { bp: 60 },
    Barrage: { isBullet: true },
    Bubble: { bp: 40 },
    Chatter: { bp: 65 },
    'Egg Bomb': { isBullet: true },
    'Follow Me': { priority: 2 },
    Hurricane: { bp: 110 },
    'Hidden Power': { bp: 60 },
    'Hidden Power Bug': { bp: 60 },
    'Hidden Power Dark': { bp: 60 },
    'Hidden Power Dragon': { bp: 60 },
    'Hidden Power Electric': { bp: 60 },
    'Hidden Power Fighting': { bp: 60 },
    'Hidden Power Fire': { bp: 60 },
    'Hidden Power Flying': { bp: 60 },
    'Hidden Power Ghost': { bp: 60 },
    'Hidden Power Grass': { bp: 60 },
    'Hidden Power Ground': { bp: 60 },
    'Hidden Power Ice': { bp: 60 },
    'Hidden Power Poison': { bp: 60 },
    'Hidden Power Psychic': { bp: 60 },
    'Hidden Power Rock': { bp: 60 },
    'Hidden Power Steel': { bp: 60 },
    'Hidden Power Water': { bp: 60 },
    'Magma Storm': { bp: 100 },
    'Magnet Bomb': { isBullet: true },
    'Mist Ball': { isBullet: true },
    Moonlight: { type: 'Fairy' },
    'Mud Bomb': { isBullet: true },
    'Searing Shot': { isBullet: true },
    'Smelling Salts': { bp: 70 },
    Synchronoise: { bp: 120 },
    'Techno Blast': { bp: 120 },
    Thunder: { bp: 110 },
    'Wake-Up Slap': { bp: 70 },
    'Acid Spray': { isBullet: true },
    'Air Cutter': { bp: 60 },
    'Ancient Power': {},
    Assurance: { bp: 60 },
    'Aura Sphere': { bp: 80, isBullet: true, isPulse: true },
    Blizzard: { bp: 110 },
    'Bullet Seed': { isBullet: true },
    Charm: { type: 'Fairy' },
    'Cotton Spore': { target: 'allAdjacentFoes' },
    Crabhammer: { bp: 100 },
    'Dark Pulse': { isPulse: true },
    'Draco Meteor': { bp: 130 },
    'Dragon Pulse': { bp: 85, isPulse: true },
    'Electro Ball': { isBullet: true },
    'Energy Ball': { bp: 90, isBullet: true },
    'Final Gambit': { makesContact: false },
    'Fire Blast': { bp: 110 },
    'Fire Pledge': { bp: 80 },
    Flamethrower: { bp: 90 },
    'Focus Blast': { isBullet: true },
    'Frost Breath': { bp: 60 },
    'Fury Cutter': { bp: 40 },
    'Future Sight': { bp: 120 },
    'Grass Pledge': { bp: 80 },
    'Gyro Ball': { isBullet: true },
    'Heal Pulse': { isPulse: true },
    'Heat Wave': { bp: 95 },
    Hex: { bp: 65 },
    'Hydro Pump': { bp: 110 },
    'Ice Beam': { bp: 90 },
    Incinerate: { bp: 60 },
    'Leaf Storm': { bp: 130 },
    Lick: { bp: 30 },
    'Low Sweep': { bp: 65 },
    'Meteor Mash': { bp: 90 },
    'Muddy Water': { bp: 90 },
    Octazooka: { isBullet: true },
    Overheat: { bp: 130 },
    'Pin Missile': { bp: 25 },
    'Power Gem': { bp: 80 },
    'Rage Powder': { priority: 2 },
    'Rock Tomb': { bp: 60 },
    'Rock Wrecker': { isBullet: true },
    'Seed Bomb': { isBullet: true },
    'Shadow Ball': { isBullet: true },
    'Skull Bash': { bp: 130 },
    'Sludge Bomb': { isBullet: true },
    Smog: { bp: 30 },
    Snore: { bp: 50 },
    'Storm Throw': { bp: 60 },
    'Struggle Bug': { bp: 50 },
    Surf: { bp: 90 },
    'Sweet Kiss': { type: 'Fairy' },
    Thunderbolt: { bp: 90 },
    'Vine Whip': { bp: 45 },
    'Water Pledge': { bp: 80 },
    'Water Pulse': { isPulse: true },
    'Weather Ball': { isBullet: true },
    'Zap Cannon': { isBullet: true },
    'Diamond Storm': {
        bp: 100,
        type: 'Rock',
        target: 'allAdjacentFoes',
        category: 'Physical',
        secondaries: true,
    },
    'Fell Stinger': {
        bp: 30,
        type: 'Bug',
        makesContact: true,
        category: 'Physical',
    },
    'Flying Press': {
        bp: 80,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
    },
    'Hyperspace Fury': {
        bp: 100,
        type: 'Dark',
        breaksProtect: true,
        category: 'Physical',
    },
    'Hyperspace Hole': {
        bp: 80,
        type: 'Psychic',
        breaksProtect: true,
        category: 'Special',
    },
    'King\'s Shield': { bp: 0, type: 'Steel', priority: 4 },
    'Misty Terrain': { bp: 0, type: 'Fairy' },
    'Mystical Fire': {
        bp: 65,
        type: 'Fire',
        category: 'Special',
        secondaries: true,
    },
    'Parabolic Charge': {
        bp: 50,
        type: 'Electric',
        drain: [1, 2],
        target: 'allAdjacent',
        category: 'Special',
    },
    'Parting Shot': { bp: 0, type: 'Dark', isSound: true },
    'Phantom Force': {
        bp: 90,
        type: 'Ghost',
        breaksProtect: true,
        makesContact: true,
        category: 'Physical',
    },
    Powder: { bp: 0, type: 'Bug', priority: 1 },
    'Spiky Shield': { bp: 0, type: 'Grass', priority: 4 },
    'Thousand Arrows': { bp: 90, type: 'Ground', target: 'allAdjacentFoes', category: 'Physical' },
    'Thousand Waves': { bp: 90, type: 'Ground', target: 'allAdjacentFoes', category: 'Physical' },
    'Water Shuriken': {
        bp: 15,
        type: 'Water',
        multihit: [2, 5],
        priority: 1,
        category: 'Physical',
    },
    'Dragon Ascent': {
        bp: 120,
        type: 'Flying',
        makesContact: true,
        category: 'Physical',
    },
    'Electric Terrain': { bp: 0, type: 'Electric' },
    Geomancy: { bp: 0, type: 'Fairy' },
    'Grassy Terrain': { bp: 0, type: 'Grass' },
    'Ion Deluge': { bp: 0, type: 'Electric', priority: 1 },
    'Land\'s Wrath': { bp: 90, type: 'Ground', target: 'allAdjacentFoes', category: 'Physical' },
    'Light of Ruin': { bp: 140, type: 'Fairy', recoil: [1, 2], category: 'Special' },
    'Oblivion Wing': {
        bp: 80,
        type: 'Flying',
        drain: [3, 4],
        category: 'Special',
    },
    'Origin Pulse': {
        bp: 110,
        type: 'Water',
        target: 'allAdjacentFoes',
        category: 'Special',
        isPulse: true,
    },
    'Precipice Blades': {
        bp: 120,
        type: 'Ground',
        target: 'allAdjacentFoes',
        category: 'Physical',
    },
    Rototiller: { bp: 0, type: 'Ground' },
    'Steam Eruption': {
        bp: 110,
        type: 'Water',
        category: 'Special',
        secondaries: true,
    },
    'Aromatic Mist': { bp: 0, type: 'Fairy' },
    'Baby-Doll Eyes': { bp: 0, type: 'Fairy', priority: 1 },
    Belch: { bp: 120, type: 'Poison', category: 'Special' },
    Boomburst: {
        bp: 140,
        type: 'Normal',
        isSound: true,
        target: 'allAdjacent',
        category: 'Special',
    },
    Celebrate: { bp: 0, type: 'Normal' },
    Confide: { bp: 0, type: 'Normal', isSound: true },
    'Crafty Shield': { bp: 0, type: 'Fairy', priority: 3 },
    'Dazzling Gleam': { bp: 80, type: 'Fairy', target: 'allAdjacentFoes', category: 'Special' },
    'Disarming Voice': {
        bp: 40,
        type: 'Fairy',
        isSound: true,
        target: 'allAdjacentFoes',
        category: 'Special',
    },
    'Draining Kiss': {
        bp: 50,
        type: 'Fairy',
        drain: [3, 4],
        makesContact: true,
        category: 'Special',
    },
    'Eerie Impulse': { bp: 0, type: 'Electric' },
    Electrify: { bp: 0, type: 'Electric' },
    'Fairy Lock': { bp: 0, type: 'Fairy' },
    'Fairy Wind': { bp: 40, type: 'Fairy', category: 'Special' },
    'Flower Shield': { bp: 0, type: 'Fairy' },
    'Forest\'s Curse': { bp: 0, type: 'Grass' },
    'Freeze-Dry': {
        bp: 70,
        type: 'Ice',
        category: 'Special',
        secondaries: true,
    },
    'Happy Hour': { bp: 0, type: 'Normal' },
    'Hold Back': {
        bp: 40,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
    },
    'Hold Hands': { bp: 0, type: 'Normal' },
    Infestation: { bp: 20, type: 'Bug', makesContact: true, category: 'Special' },
    'Magnetic Flux': { bp: 0, type: 'Electric' },
    'Mat Block': { bp: 0, type: 'Fighting' },
    Moonblast: {
        bp: 95,
        type: 'Fairy',
        category: 'Special',
        secondaries: true,
    },
    'Noble Roar': { bp: 0, type: 'Normal', isSound: true },
    Nuzzle: {
        bp: 20,
        type: 'Electric',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    'Petal Blizzard': {
        bp: 90,
        type: 'Grass',
        target: 'allAdjacent',
        category: 'Physical',
    },
    'Play Nice': { bp: 0, type: 'Normal' },
    'Play Rough': {
        bp: 90,
        type: 'Fairy',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
    },
    'Power-Up Punch': {
        bp: 40,
        type: 'Fighting',
        makesContact: true,
        isPunch: true,
        category: 'Physical',
        secondaries: true,
    },
    'Sticky Web': { bp: 0, type: 'Bug' },
    'Topsy-Turvy': { bp: 0, type: 'Dark' },
    'Trick-or-Treat': { bp: 0, type: 'Ghost' },
    'Venom Drench': { bp: 0, type: 'Poison', target: 'allAdjacentFoes' },
};
const XY = (0, util_1.extend)(true, {}, BW, XY_PATCH);
const SM_PATCH = {
    'Ally Switch': { priority: 2 },
    Aeroblast: { zp: 180 },
    Barrage: { zp: 100 },
    Bide: { zp: 100 },
    'Bone Club': { zp: 120 },
    Bonemerang: { zp: 100 },
    Bubble: { zp: 100 },
    Chatter: { zp: 120 },
    'Chip Away': { zp: 140 },
    Clamp: { zp: 100 },
    'Comet Punch': { zp: 100 },
    Constrict: { zp: 100 },
    'Crush Grip': { zp: 190 },
    'Diamond Storm': { zp: 180 },
    'Dizzy Punch': { zp: 140 },
    'Double Slap': { zp: 100 },
    'Dragon Ascent': { zp: 190 },
    'Dragon Rage': { zp: 100 },
    'Egg Bomb': { zp: 180 },
    'Feint Attack': { zp: 120 },
    'Fiery Dance': { zp: 160 },
    'Flame Burst': { zp: 140 },
    Frustration: { zp: 160 },
    'Grass Knot': { zp: 160 },
    'Head Charge': { zp: 190 },
    'Heart Stamp': { zp: 120 },
    'Heat Crash': { zp: 160 },
    'Heavy Slam': { zp: 160 },
    Hurricane: { zp: 185 },
    'Hidden Power': { zp: 120 },
    'Hidden Power Bug': { zp: 120 },
    'Hidden Power Dark': { zp: 120 },
    'Hidden Power Dragon': { zp: 120 },
    'Hidden Power Electric': { zp: 120 },
    'Hidden Power Fighting': { zp: 120 },
    'Hidden Power Fire': { zp: 120 },
    'Hidden Power Flying': { zp: 120 },
    'Hidden Power Ghost': { zp: 120 },
    'Hidden Power Grass': { zp: 120 },
    'Hidden Power Ground': { zp: 120 },
    'Hidden Power Ice': { zp: 120 },
    'Hidden Power Poison': { zp: 120 },
    'Hidden Power Psychic': { zp: 120 },
    'Hidden Power Rock': { zp: 120 },
    'Hidden Power Steel': { zp: 120 },
    'Hidden Power Water': { zp: 120 },
    'Hyper Fang': { zp: 160 },
    'Hyperspace Fury': { zp: 180 },
    'Hyperspace Hole': { zp: 160 },
    'Ice Ball': { zp: 100 },
    Judgment: { zp: 180 },
    'Jump Kick': { zp: 180 },
    'Karate Chop': { zp: 100 },
    'Knock Off': { zp: 120 },
    'Land\'s Wrath': { zp: 185 },
    'Light of Ruin': { zp: 200 },
    'Low Kick': { zp: 160 },
    'Luster Purge': { zp: 140 },
    'Magma Storm': { zp: 180 },
    'Magnet Bomb': { zp: 120 },
    Magnitude: { zp: 140 },
    'Mirror Shot': { zp: 120 },
    'Mist Ball': { zp: 140 },
    'Mud Bomb': { zp: 120 },
    'Natural Gift': { zp: 160 },
    'Needle Arm': { zp: 120 },
    'Oblivion Wing': { zp: 160 },
    'Ominous Wind': { zp: 120 },
    'Origin Pulse': { zp: 185 },
    'Precipice Blades': { zp: 190 },
    'Psycho Boost': { zp: 200 },
    Psywave: { zp: 100 },
    Punishment: { zp: 160 },
    Pursuit: { zp: 100 },
    Rage: { zp: 100 },
    'Rapid Spin': { zp: 100 },
    'Razor Wind': { zp: 160 },
    'Relic Song': { zp: 140 },
    Return: { zp: 160 },
    'Roar of Time': { zp: 200 },
    'Rock Climb': { zp: 175 },
    'Rolling Kick': { zp: 120 },
    'Sacred Fire': { zp: 180 },
    'Searing Shot': { zp: 180 },
    'Secret Power': { zp: 140 },
    'Seed Flare': { zp: 190 },
    'Shadow Force': { zp: 190 },
    'Signal Beam': { zp: 140 },
    'Silver Wind': { zp: 120 },
    'Sky Drop': { zp: 120 },
    'Sky Uppercut': { zp: 160 },
    'Smelling Salts': { zp: 140 },
    'Solar Beam': { zp: 190 },
    'Sonic Boom': { zp: 100 },
    'Spacial Rend': { zp: 180 },
    'Spike Cannon': { zp: 120 },
    'Steam Eruption': { zp: 185 },
    Steamroller: { zp: 120 },
    Synchronoise: { zp: 190 },
    'Techno Blast': { zp: 190 },
    'Thousand Arrows': { zp: 180 },
    'Thousand Waves': { zp: 175 },
    'Trump Card': { zp: 160 },
    Thunder: { zp: 185 },
    Twineedle: { zp: 100 },
    'Wake-Up Slap': { zp: 140 },
    'Wring Out': { zp: 190 },
    Absorb: { zp: 100 },
    Acid: { zp: 100 },
    'Acid Spray': { zp: 100 },
    Acrobatics: { zp: 100 },
    'Aerial Ace': { zp: 120 },
    'Air Cutter': { zp: 120 },
    'Air Slash': { zp: 140 },
    'Ancient Power': { zp: 120 },
    'Aqua Jet': { zp: 100 },
    'Aqua Tail': { zp: 175 },
    'Arm Thrust': { zp: 100 },
    Assurance: { zp: 120 },
    Astonish: { zp: 100 },
    'Attack Order': { zp: 175 },
    'Aura Sphere': { zp: 160 },
    'Aurora Beam': { zp: 120 },
    Avalanche: { zp: 120 },
    'Beat Up': { zp: 100 },
    Belch: { zp: 190 },
    Bind: { zp: 100 },
    Bite: { zp: 120 },
    'Blast Burn': { zp: 200 },
    'Blaze Kick': { zp: 160 },
    Blizzard: { zp: 185 },
    'Blue Flare': { zp: 195 },
    'Body Slam': { zp: 160 },
    'Bolt Strike': { zp: 195 },
    'Bone Rush': { zp: 140 },
    Boomburst: { zp: 200 },
    Bounce: { zp: 160 },
    'Brave Bird': { zp: 190 },
    'Brick Break': { zp: 140 },
    Brine: { zp: 120 },
    'Bubble Beam': { zp: 120 },
    'Bug Bite': { zp: 120 },
    'Bug Buzz': { zp: 175 },
    Bulldoze: { zp: 120 },
    'Bullet Punch': { zp: 100 },
    'Bullet Seed': { zp: 140 },
    'Charge Beam': { zp: 100 },
    'Circle Throw': { zp: 120 },
    'Clear Smog': { zp: 100 },
    'Close Combat': { zp: 190 },
    Confusion: { zp: 100 },
    Counter: { zp: 100 },
    Covet: { zp: 120 },
    Crabhammer: { zp: 180 },
    'Cross Chop': { zp: 180 },
    'Cross Poison': { zp: 140 },
    Crunch: { zp: 160 },
    'Crush Claw': { zp: 140 },
    Cut: { zp: 100 },
    'Dark Pulse': { zp: 160 },
    'Dazzling Gleam': { zp: 160 },
    Dig: { zp: 160 },
    'Disarming Voice': { zp: 100 },
    Discharge: { zp: 160 },
    Dive: { zp: 160 },
    'Doom Desire': { zp: 200 },
    'Double-Edge': { zp: 190 },
    'Double Hit': { zp: 140 },
    'Double Kick': { zp: 100 },
    'Draco Meteor': { zp: 195 },
    'Dragon Breath': { zp: 120 },
    'Dragon Claw': { zp: 160 },
    'Dragon Pulse': { zp: 160 },
    'Dragon Rush': { zp: 180 },
    'Dragon Tail': { zp: 120 },
    'Draining Kiss': { zp: 100 },
    'Drain Punch': { zp: 140 },
    'Dream Eater': { zp: 180 },
    'Drill Peck': { zp: 160 },
    'Drill Run': { zp: 160 },
    'Dual Chop': { zp: 100 },
    'Dynamic Punch': { zp: 180 },
    'Earth Power': { zp: 175 },
    Earthquake: { zp: 180 },
    'Echoed Voice': { zp: 100 },
    'Electro Ball': { zp: 160 },
    Electroweb: { zp: 100 },
    Ember: { zp: 100 },
    Endeavor: { zp: 160 },
    'Energy Ball': { zp: 175 },
    Eruption: { zp: 200 },
    Explosion: { zp: 200 },
    Extrasensory: { zp: 160 },
    'Extreme Speed': { zp: 160 },
    Facade: { zp: 140 },
    'Fairy Wind': { zp: 100 },
    'Fake Out': { zp: 100 },
    'False Swipe': { zp: 100 },
    Feint: { zp: 100 },
    'Fell Stinger': { bp: 50, zp: 100 },
    'Final Gambit': { zp: 180 },
    'Fire Blast': { zp: 185 },
    'Fire Fang': { zp: 120 },
    'Fire Pledge': { zp: 160 },
    'Fire Punch': { zp: 140 },
    'Fire Spin': { zp: 100 },
    Fissure: { zp: 180 },
    Flail: { zp: 160 },
    'Flame Charge': { zp: 100 },
    'Flame Wheel': { zp: 120 },
    Flamethrower: { zp: 175 },
    'Flare Blitz': { zp: 190 },
    'Flash Cannon': { zp: 160 },
    Fling: { zp: 100 },
    Fly: { zp: 175 },
    'Flying Press': { bp: 100, zp: 170 },
    'Focus Blast': { zp: 190 },
    'Focus Punch': { zp: 200 },
    'Force Palm': { zp: 120 },
    'Foul Play': { zp: 175 },
    'Freeze-Dry': { zp: 140 },
    'Freeze Shock': { zp: 200 },
    'Frenzy Plant': { zp: 200 },
    'Frost Breath': { zp: 120 },
    'Fury Attack': { zp: 100 },
    'Fury Cutter': { zp: 100 },
    'Fury Swipes': { zp: 100 },
    'Fusion Bolt': { zp: 180 },
    'Fusion Flare': { zp: 180 },
    'Future Sight': { zp: 190 },
    'Gear Grind': { zp: 180 },
    'Giga Drain': { zp: 140 },
    'Giga Impact': { zp: 200 },
    Glaciate: { zp: 120 },
    'Grass Pledge': { zp: 160 },
    Guillotine: { zp: 180 },
    'Gunk Shot': { zp: 190 },
    Gust: { zp: 100 },
    'Gyro Ball': { zp: 160 },
    'Hammer Arm': { zp: 180 },
    Headbutt: { zp: 140 },
    'Head Smash': { zp: 200 },
    'Heat Wave': { zp: 175 },
    Hex: { zp: 160 },
    'High Jump Kick': { zp: 195 },
    'Hold Back': { zp: 100 },
    'Horn Attack': { zp: 120 },
    'Horn Drill': { zp: 180 },
    'Horn Leech': { zp: 140 },
    'Hydro Cannon': { zp: 200 },
    'Hydro Pump': { zp: 185 },
    'Hyper Beam': { zp: 200 },
    'Hyper Voice': { zp: 175 },
    'Ice Beam': { zp: 175 },
    'Ice Burn': { zp: 200 },
    'Ice Fang': { zp: 120 },
    'Ice Punch': { zp: 140 },
    'Ice Shard': { zp: 100 },
    'Icicle Crash': { zp: 160 },
    'Icicle Spear': { zp: 140 },
    'Icy Wind': { zp: 100 },
    Incinerate: { zp: 120 },
    Inferno: { zp: 180 },
    Infestation: { zp: 100 },
    'Iron Head': { zp: 160 },
    'Iron Tail': { zp: 180 },
    'Last Resort': { zp: 200 },
    'Lava Plume': { zp: 160 },
    'Leaf Blade': { zp: 175 },
    'Leaf Storm': { zp: 195 },
    'Leaf Tornado': { zp: 120 },
    'Leech Life': { bp: 80, zp: 160 },
    Lick: { zp: 100 },
    'Low Sweep': { zp: 120 },
    'Mach Punch': { zp: 100 },
    'Magical Leaf': { zp: 120 },
    'Mega Drain': { zp: 120 },
    Megahorn: { zp: 190 },
    'Mega Kick': { zp: 190 },
    'Mega Punch': { zp: 160 },
    'Metal Burst': { zp: 100 },
    'Metal Claw': { zp: 100 },
    'Meteor Mash': { zp: 175 },
    'Mirror Coat': { zp: 100 },
    Moonblast: { zp: 175 },
    'Mud Shot': { zp: 100 },
    'Mud-Slap': { zp: 100 },
    'Muddy Water': { zp: 175 },
    'Mystical Fire': { bp: 75, zp: 140 },
    'Night Daze': { zp: 160 },
    'Night Shade': { zp: 100 },
    'Night Slash': { zp: 140 },
    Nuzzle: { zp: 100 },
    Octazooka: { zp: 120 },
    Outrage: { zp: 190 },
    Overheat: { zp: 195 },
    'Paleo Wave': { zp: 160 },
    'Parabolic Charge': { bp: 65, zp: 120 },
    Payback: { zp: 100 },
    'Pay Day': { zp: 100 },
    Peck: { zp: 100 },
    'Petal Blizzard': { zp: 175 },
    'Petal Dance': { zp: 190 },
    'Phantom Force': { zp: 175 },
    'Pin Missile': { zp: 140 },
    'Play Rough': { zp: 175 },
    Pluck: { zp: 120 },
    'Poison Fang': { zp: 100 },
    'Poison Jab': { zp: 160 },
    'Poison Sting': { zp: 100 },
    'Poison Tail': { zp: 100 },
    'Polar Flare': { zp: 140 },
    Pound: { zp: 100 },
    'Powder Snow': { zp: 100 },
    'Power Gem': { zp: 160 },
    'Power-Up Punch': { zp: 100 },
    'Power Whip': { zp: 190 },
    Present: { zp: 100 },
    Psybeam: { zp: 120 },
    Psychic: { zp: 175 },
    'Psycho Cut': { zp: 140 },
    Psyshock: { zp: 160 },
    Psystrike: { zp: 180 },
    'Quick Attack': { zp: 100 },
    'Razor Leaf': { zp: 100 },
    'Razor Shell': { zp: 140 },
    Retaliate: { zp: 140 },
    Revenge: { zp: 120 },
    Reversal: { zp: 160 },
    'Rock Blast': { isBullet: true, zp: 140 },
    'Rock Slide': { zp: 140 },
    'Rock Smash': { zp: 100 },
    'Rock Throw': { zp: 100 },
    'Rock Tomb': { zp: 120 },
    'Rock Wrecker': { zp: 200 },
    Rollout: { zp: 100 },
    Round: { zp: 120 },
    'Sacred Sword': { zp: 175 },
    'Sand Tomb': { zp: 100 },
    Scald: { zp: 160 },
    Scratch: { zp: 100 },
    'Secret Sword': { zp: 160 },
    'Seed Bomb': { zp: 160 },
    'Seismic Toss': { zp: 100 },
    'Self-Destruct': { zp: 200 },
    'Shadow Ball': { zp: 160 },
    'Shadow Claw': { zp: 140 },
    'Shadow Punch': { zp: 120 },
    'Shadow Sneak': { zp: 100 },
    'Shadow Strike': { zp: 160 },
    'Sheer Cold': { zp: 180 },
    'Shock Wave': { zp: 120 },
    'Skull Bash': { zp: 195 },
    'Sky Attack': { zp: 200 },
    Slam: { zp: 160 },
    Slash: { zp: 140 },
    Sludge: { zp: 120 },
    'Sludge Bomb': { zp: 175 },
    'Sludge Wave': { zp: 175 },
    'Smack Down': { zp: 100 },
    Smog: { zp: 100 },
    Snarl: { zp: 100 },
    Snore: { zp: 100 },
    Spark: { zp: 120 },
    'Spit Up': { zp: 100 },
    'Steel Wing': { zp: 140 },
    Stomp: { zp: 120 },
    'Stone Edge': { zp: 180 },
    'Stored Power': { zp: 160 },
    'Storm Throw': { zp: 120 },
    Strength: { zp: 160 },
    'Struggle Bug': { zp: 100 },
    Submission: { zp: 160 },
    'Sucker Punch': { bp: 70, zp: 140 },
    'Super Fang': { zp: 100 },
    Superpower: { zp: 190 },
    Surf: { zp: 175 },
    Swift: { zp: 120 },
    Tackle: { bp: 40, zp: 100 },
    'Tail Slap': { zp: 140 },
    'Take Down': { zp: 175 },
    Thief: { zp: 120 },
    Thrash: { zp: 190 },
    Thunderbolt: { zp: 175 },
    'Thunder Fang': { zp: 120 },
    'Thunder Punch': { zp: 140 },
    'Thunder Shock': { zp: 100 },
    'Tri Attack': { zp: 160 },
    'Triple Kick': { zp: 120 },
    Twister: { zp: 100 },
    'U-turn': { zp: 140 },
    Uproar: { zp: 175 },
    'Vacuum Wave': { zp: 100 },
    'V-create': { zp: 220 },
    Venoshock: { zp: 120 },
    'Vine Whip': { zp: 100 },
    'Vise Grip': { zp: 100 },
    'Vital Throw': { zp: 140 },
    'Volt Switch': { zp: 140 },
    'Volt Tackle': { zp: 190 },
    Waterfall: { zp: 160 },
    'Water Gun': { zp: 100 },
    'Water Pledge': { zp: 160 },
    'Water Pulse': { zp: 120 },
    'Water Shuriken': { category: 'Special', zp: 100 },
    'Water Spout': { zp: 200 },
    'Weather Ball': { zp: 160 },
    Whirlpool: { zp: 100 },
    'Wild Charge': { zp: 175 },
    'Wing Attack': { zp: 120 },
    'Wood Hammer': { zp: 190 },
    Wrap: { zp: 100 },
    'X-Scissor': { zp: 160 },
    'Zap Cannon': { zp: 190 },
    'Zen Headbutt': { zp: 160 },
    '10,000,000 Volt Thunderbolt': { bp: 195, type: 'Electric', category: 'Special', isZ: true },
    'Acid Downpour': { bp: 1, type: 'Poison', category: 'Physical', isZ: true },
    'All-Out Pummeling': { bp: 1, type: 'Fighting', category: 'Physical', isZ: true },
    'Baddy Bad': { bp: 90, type: 'Dark', category: 'Special', zp: 175 },
    'Baneful Bunker': { bp: 0, type: 'Poison', priority: 4 },
    'Beak Blast': {
        bp: 100,
        type: 'Flying',
        category: 'Physical',
        isBullet: true,
        zp: 180,
    },
    'Black Hole Eclipse': { bp: 1, type: 'Dark', category: 'Physical', isZ: true },
    'Bloom Doom': { bp: 1, type: 'Grass', category: 'Physical', isZ: true },
    'Bouncy Bubble': {
        bp: 90,
        type: 'Water',
        drain: [1, 2],
        category: 'Special',
        zp: 175,
    },
    'Breakneck Blitz': { bp: 1, type: 'Normal', category: 'Physical', isZ: true },
    'Buzzy Buzz': {
        bp: 90,
        type: 'Electric',
        category: 'Special',
        secondaries: true,
        zp: 175,
    },
    Catastropika: {
        bp: 210,
        type: 'Electric',
        makesContact: true,
        category: 'Physical',
        isZ: true,
    },
    'Clangorous Soulblaze': {
        bp: 185,
        type: 'Dragon',
        isSound: true,
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
        isZ: true,
    },
    'Continental Crush': { bp: 1, type: 'Rock', category: 'Physical', isZ: true },
    'Core Enforcer': {
        bp: 100,
        type: 'Dragon',
        target: 'allAdjacentFoes',
        category: 'Special',
        zp: 140,
    },
    'Corkscrew Crash': { bp: 1, type: 'Steel', category: 'Physical', isZ: true },
    'Devastating Drake': { bp: 1, type: 'Dragon', category: 'Physical', isZ: true },
    'Double Iron Bash': {
        bp: 60,
        type: 'Steel',
        multihit: 2,
        makesContact: true,
        isPunch: true,
        category: 'Physical',
        secondaries: true,
        zp: 180,
    },
    'Dragon Hammer': {
        bp: 90,
        type: 'Dragon',
        makesContact: true,
        category: 'Physical',
        zp: 175,
    },
    'Extreme Evoboost': { bp: 0, type: 'Normal', isZ: true },
    'Fleur Cannon': {
        bp: 130,
        type: 'Fairy',
        self: { boosts: { spa: -2 } },
        category: 'Special',
        zp: 195,
    },
    'Floral Healing': { bp: 0, type: 'Fairy' },
    'Freezy Frost': { bp: 90, type: 'Ice', category: 'Special', zp: 175 },
    'Genesis Supernova': {
        bp: 185,
        type: 'Psychic',
        category: 'Special',
        secondaries: true,
        isZ: true,
    },
    'Gigavolt Havoc': { bp: 1, type: 'Electric', category: 'Physical', isZ: true },
    'Glitzy Glow': { bp: 90, type: 'Psychic', category: 'Special', zp: 175 },
    'Guardian of Alola': { bp: 0, type: 'Fairy', category: 'Special', isZ: true },
    'Hydro Vortex': { bp: 1, type: 'Water', category: 'Physical', isZ: true },
    'Ice Hammer': {
        bp: 100,
        type: 'Ice',
        makesContact: true,
        isPunch: true,
        category: 'Physical',
        zp: 180,
    },
    'Inferno Overdrive': { bp: 1, type: 'Fire', category: 'Physical', isZ: true },
    Instruct: { bp: 0, type: 'Psychic' },
    'Let\'s Snuggle Forever': {
        bp: 190,
        type: 'Fairy',
        makesContact: true,
        category: 'Physical',
        isZ: true,
    },
    'Light That Burns the Sky': {
        bp: 200,
        type: 'Psychic',
        category: 'Special',
        isZ: true,
    },
    'Malicious Moonsault': {
        bp: 180,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
        isZ: true,
    },
    'Menacing Moonraze Maelstrom': { bp: 200, type: 'Ghost', category: 'Special', isZ: true },
    'Mind Blown': {
        bp: 150,
        type: 'Fire',
        mindBlownRecoil: true,
        target: 'allAdjacent',
        category: 'Special',
        zp: 200,
    },
    'Multi-Attack': {
        bp: 90,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
        zp: 185,
    },
    'Nature\'s Madness': { bp: 0, type: 'Fairy', category: 'Special', zp: 100 },
    'Never-Ending Nightmare': { bp: 1, type: 'Ghost', category: 'Physical', isZ: true },
    'Oceanic Operetta': { bp: 195, type: 'Water', category: 'Special', isZ: true },
    'Psychic Terrain': { bp: 0, type: 'Psychic' },
    'Pulverizing Pancake': {
        bp: 210,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
        isZ: true,
    },
    'Revelation Dance': { bp: 90, type: 'Normal', category: 'Special', zp: 175 },
    'Sappy Seed': { bp: 90, type: 'Grass', category: 'Physical', zp: 175 },
    'Savage Spin-Out': { bp: 1, type: 'Bug', category: 'Physical', isZ: true },
    'Searing Sunraze Smash': {
        bp: 200,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
        isZ: true,
    },
    'Shadow Bone': {
        bp: 85,
        type: 'Ghost',
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
    'Shattered Psyche': { bp: 1, type: 'Psychic', category: 'Physical', isZ: true },
    'Shore Up': { bp: 0, type: 'Ground' },
    'Sinister Arrow Raid': { bp: 180, type: 'Ghost', category: 'Physical', isZ: true },
    'Sizzly Slide': {
        bp: 90,
        type: 'Fire',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 175,
    },
    'Solar Blade': {
        bp: 125,
        type: 'Grass',
        makesContact: true,
        category: 'Physical',
        zp: 190,
    },
    'Soul-Stealing 7-Star Strike': {
        bp: 195,
        type: 'Ghost',
        makesContact: true,
        category: 'Physical',
        isZ: true,
    },
    'Sparkly Swirl': { bp: 90, type: 'Fairy', category: 'Special', zp: 175 },
    'Splintered Stormshards': { bp: 190, type: 'Rock', category: 'Physical', isZ: true },
    Spotlight: { bp: 0, type: 'Normal', priority: 3 },
    'Stoked Sparksurfer': {
        bp: 175,
        type: 'Electric',
        category: 'Special',
        secondaries: true,
        isZ: true,
    },
    'Subzero Slammer': { bp: 1, type: 'Ice', category: 'Physical', isZ: true },
    'Supersonic Skystrike': { bp: 1, type: 'Flying', category: 'Physical', isZ: true },
    'Tectonic Rage': { bp: 1, type: 'Ground', category: 'Physical', isZ: true },
    'Throat Chop': {
        bp: 80,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
    'Toxic Thread': { bp: 0, type: 'Poison' },
    'Twinkle Tackle': { bp: 1, type: 'Fairy', category: 'Physical', isZ: true },
    'Zippy Zap': {
        bp: 50,
        type: 'Electric',
        willCrit: true,
        priority: 2,
        makesContact: true,
        category: 'Physical',
        zp: 100,
    },
    Accelerock: {
        bp: 40,
        type: 'Rock',
        priority: 1,
        makesContact: true,
        category: 'Physical',
        zp: 100,
    },
    'Anchor Shot': {
        bp: 80,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
    'Aurora Veil': { bp: 0, type: 'Ice' },
    'Brutal Swing': {
        bp: 60,
        type: 'Dark',
        makesContact: true,
        target: 'allAdjacent',
        category: 'Physical',
        zp: 120,
    },
    'Burn Up': { bp: 130, type: 'Fire', category: 'Special', zp: 195 },
    'Clanging Scales': {
        bp: 110,
        type: 'Dragon',
        isSound: true,
        target: 'allAdjacentFoes',
        category: 'Special',
        zp: 185,
    },
    'Darkest Lariat': {
        bp: 85,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
        ignoreDefensive: true,
        zp: 160,
    },
    'Fire Lash': {
        bp: 80,
        type: 'Fire',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
    'First Impression': {
        bp: 90,
        type: 'Bug',
        priority: 2,
        makesContact: true,
        category: 'Physical',
        zp: 175,
    },
    'Floaty Fall': {
        bp: 90,
        type: 'Flying',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 175,
    },
    'Gear Up': { bp: 0, type: 'Steel' },
    'High Horsepower': {
        bp: 95,
        type: 'Ground',
        makesContact: true,
        category: 'Physical',
        zp: 175,
    },
    'Laser Focus': { bp: 0, type: 'Normal' },
    Leafage: { bp: 40, type: 'Grass', category: 'Physical', zp: 100 },
    Liquidation: {
        bp: 85,
        type: 'Water',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
    Lunge: {
        bp: 80,
        type: 'Bug',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
    'Moongeist Beam': { bp: 100, type: 'Ghost', category: 'Special', zp: 180 },
    'Photon Geyser': {
        bp: 100,
        type: 'Psychic',
        category: 'Special',
        zp: 180,
    },
    'Pika Papow': { bp: 0, type: 'Electric', category: 'Special', zp: 100 },
    'Plasma Fists': {
        bp: 100,
        type: 'Electric',
        makesContact: true,
        isPunch: true,
        category: 'Physical',
        zp: 180,
    },
    'Pollen Puff': {
        bp: 90,
        type: 'Bug',
        category: 'Special',
        isBullet: true,
        zp: 175,
    },
    'Power Trip': {
        bp: 20,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
        zp: 160,
    },
    'Prismatic Laser': { bp: 160, type: 'Psychic', category: 'Special', zp: 200 },
    'Psychic Fangs': {
        bp: 85,
        type: 'Psychic',
        makesContact: true,
        isBite: true,
        category: 'Physical',
        zp: 160,
    },
    Purify: { bp: 0, type: 'Poison' },
    'Shell Trap': {
        bp: 150,
        type: 'Fire',
        target: 'allAdjacentFoes',
        category: 'Special',
        zp: 200,
    },
    'Smart Strike': {
        bp: 70,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
        zp: 140,
    },
    'Sparkling Aria': {
        bp: 90,
        type: 'Water',
        isSound: true,
        target: 'allAdjacent',
        category: 'Special',
        secondaries: true,
        zp: 175,
    },
    'Spectral Thief': {
        bp: 90,
        type: 'Ghost',
        makesContact: true,
        category: 'Physical',
        zp: 175,
    },
    'Speed Swap': { bp: 0, type: 'Psychic' },
    'Spirit Shackle': {
        bp: 80,
        type: 'Ghost',
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
    'Splishy Splash': {
        bp: 90,
        type: 'Water',
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
        zp: 175,
    },
    'Stomping Tantrum': {
        bp: 75,
        type: 'Ground',
        makesContact: true,
        category: 'Physical',
        zp: 140,
    },
    'Strength Sap': { bp: 0, type: 'Grass' },
    'Sunsteel Strike': {
        bp: 100,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
        zp: 180,
    },
    'Tearful Look': { bp: 0, type: 'Normal' },
    'Trop Kick': {
        bp: 70,
        type: 'Grass',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 140,
    },
    'Veevee Volley': {
        bp: 0,
        type: 'Normal',
        makesContact: true,
        category: 'Physical',
        zp: 100,
    },
    'Zing Zap': {
        bp: 80,
        type: 'Electric',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 160,
    },
};
const SM = (0, util_1.extend)(true, {}, XY, SM_PATCH);
const SS_PATCH = {
    'Apple Acid': {
        bp: 80,
        type: 'Grass',
        category: 'Special',
        secondaries: true,
        zp: 160,
        maxPower: 130,
    },
    'Astral Barrage': {
        bp: 120,
        type: 'Ghost',
        category: 'Special',
        target: 'allAdjacentFoes',
        zp: 190,
        maxPower: 140,
    },
    'Aura Wheel': {
        bp: 110,
        type: 'Electric',
        category: 'Physical',
        secondaries: true,
        zp: 185,
        maxPower: 140,
    },
    'Behemoth Bash': {
        bp: 100,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
        zp: 180,
        maxPower: 130,
    },
    'Behemoth Blade': {
        bp: 100,
        type: 'Steel',
        makesContact: true,
        category: 'Physical',
        zp: 180,
        maxPower: 130,
    },
    'Body Press': {
        bp: 80,
        type: 'Fighting',
        makesContact: true,
        category: 'Physical',
        overrideOffensiveStat: 'def',
        zp: 160,
        maxPower: 90,
    },
    'Bolt Beak': {
        bp: 85,
        type: 'Electric',
        makesContact: true,
        category: 'Physical',
        zp: 160,
        maxPower: 130,
    },
    'Branch Poke': {
        bp: 40,
        type: 'Grass',
        makesContact: true,
        category: 'Physical',
        zp: 100,
        maxPower: 90,
    },
    'Breaking Swipe': {
        bp: 60,
        type: 'Dragon',
        makesContact: true,
        target: 'allAdjacentFoes',
        category: 'Physical',
        secondaries: true,
        zp: 120,
        maxPower: 110,
    },
    'Burning Jealousy': {
        bp: 70,
        type: 'Fire',
        target: 'allAdjacentFoes',
        category: 'Special',
        secondaries: true,
        zp: 140,
        maxPower: 120,
    },
    'Clangorous Soul': { bp: 0, type: 'Dragon', isSound: true },
    'Coaching': {
        bp: 0,
        type: 'Fighting',
        category: 'Status',
    },
    'Corrosive Gas': {
        bp: 0,
        type: 'Poison',
        category: 'Status',
        target: 'allAdjacent',
    },
    'Court Change': { bp: 0, type: 'Normal' },
    Decorate: { bp: 0, type: 'Fairy' },
    'Dragon Darts': {
        bp: 50,
        type: 'Dragon',
        multihit: 2,
        category: 'Physical',
        zp: 100,
        maxPower: 130,
    },
    'Dragon Energy': {
        bp: 150,
        type: 'Dragon',
        category: 'Special',
        target: 'allAdjacentFoes',
        zp: 200,
        maxPower: 150,
    },
    'Drum Beating': {
        bp: 80,
        type: 'Grass',
        category: 'Physical',
        secondaries: true,
        zp: 160,
        maxPower: 130,
    },
    'Dual Wingbeat': {
        bp: 40,
        type: 'Flying',
        category: 'Physical',
        makesContact: true,
        multihit: 2,
        zp: 100,
        maxPower: 130,
    },
    'Dynamax Cannon': {
        bp: 100,
        type: 'Dragon',
        category: 'Special',
        zp: 180,
        maxPower: 130,
    },
    'Eerie Spell': {
        bp: 80,
        type: 'Psychic',
        category: 'Special',
        isSound: true,
        secondaries: true,
        zp: 160,
        maxPower: 130,
    },
    Eternabeam: {
        bp: 160,
        type: 'Dragon',
        category: 'Special',
        zp: 200,
        maxPower: 150,
    },
    'Expanding Force': {
        bp: 80,
        type: 'Psychic',
        category: 'Special',
        zp: 160,
        maxPower: 130,
    },
    'False Surrender': {
        bp: 80,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
        zp: 160,
        maxPower: 130,
    },
    'Fiery Wrath': {
        bp: 90,
        type: 'Dark',
        category: 'Special',
        target: 'allAdjacentFoes',
        secondaries: true,
        zp: 175,
        maxPower: 130,
    },
    'Fishious Rend': {
        bp: 85,
        type: 'Water',
        makesContact: true,
        isBite: true,
        category: 'Physical',
        zp: 160,
        maxPower: 130,
    },
    'Flip Turn': {
        bp: 60,
        type: 'Water',
        category: 'Physical',
        makesContact: true,
        zp: 120,
        maxPower: 110,
    },
    'Freezing Glare': {
        bp: 90,
        type: 'Psychic',
        category: 'Special',
        secondaries: true,
        zp: 175,
        maxPower: 130,
    },
    'Glacial Lance': {
        bp: 130,
        type: 'Ice',
        category: 'Physical',
        target: 'allAdjacentFoes',
        zp: 195,
        maxPower: 140,
    },
    'G-Max Befuddle': {
        bp: 10,
        type: 'Bug',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Centiferno': {
        bp: 10,
        type: 'Fire',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Cannonade': {
        bp: 10,
        type: 'Water',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Chi Strike': {
        bp: 10,
        type: 'Fighting',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Cuddle': {
        bp: 10,
        type: 'Normal',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Depletion': {
        bp: 10,
        type: 'Dragon',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Drum Solo': {
        bp: 160,
        type: 'Grass',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Fireball': {
        bp: 160,
        type: 'Fire',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Finale': {
        bp: 10,
        type: 'Fairy',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Foam Burst': {
        bp: 10,
        type: 'Water',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Gold Rush': {
        bp: 10,
        type: 'Normal',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Gravitas': {
        bp: 10,
        type: 'Psychic',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Hydrosnipe': {
        bp: 160,
        type: 'Water',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Malodor': {
        bp: 10,
        type: 'Poison',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Meltdown': {
        bp: 10,
        type: 'Steel',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max One Blow': {
        bp: 10,
        type: 'Dark',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Rapid Flow': {
        bp: 10,
        type: 'Water',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Replenish': {
        bp: 10,
        type: 'Normal',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Resonance': {
        bp: 10,
        type: 'Ice',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Sandblast': {
        bp: 10,
        type: 'Ground',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Smite': {
        bp: 10,
        type: 'Fairy',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Snooze': {
        bp: 10,
        type: 'Dark',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Steelsurge': {
        bp: 10,
        type: 'Steel',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Stonesurge': {
        bp: 10,
        type: 'Water',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Stun Shock': {
        bp: 10,
        type: 'Electric',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Sweetness': {
        bp: 10,
        type: 'Grass',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Tartness': {
        bp: 10,
        type: 'Grass',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Terror': {
        bp: 10,
        type: 'Ghost',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Vine Lash': {
        bp: 10,
        type: 'Grass',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Volcalith': {
        bp: 10,
        type: 'Rock',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Volt Crash': {
        bp: 10,
        type: 'Electric',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Wildfire': {
        bp: 10,
        type: 'Fire',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'G-Max Wind Rage': {
        bp: 10,
        type: 'Flying',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Grassy Glide': {
        bp: 70,
        type: 'Grass',
        category: 'Physical',
        makesContact: true,
        zp: 140,
        maxPower: 120,
    },
    'Grav Apple': {
        bp: 80,
        type: 'Grass',
        category: 'Physical',
        secondaries: true,
        zp: 160,
        maxPower: 130,
    },
    'Jaw Lock': {
        bp: 80,
        type: 'Dark',
        makesContact: true,
        isBite: true,
        category: 'Physical',
        zp: 160,
        maxPower: 130,
    },
    'Jungle Healing': {
        bp: 0,
        type: 'Grass',
        category: 'Status',
    },
    'Lash Out': {
        bp: 75,
        type: 'Dark',
        makesContact: true,
        category: 'Physical',
        zp: 140,
        maxPower: 130,
    },
    'Life Dew': { bp: 0, type: 'Water' },
    'Magic Powder': { bp: 0, type: 'Psychic' },
    'Max Airstream': {
        bp: 10,
        type: 'Flying',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Darkness': {
        bp: 10,
        type: 'Dark',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Flare': {
        bp: 100,
        type: 'Fire',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Flutterby': {
        bp: 10,
        type: 'Bug',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Geyser': {
        bp: 10,
        type: 'Water',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Guard': { bp: 0, type: 'Normal', priority: 4, isMax: true },
    'Max Hailstorm': {
        bp: 10,
        type: 'Ice',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Knuckle': {
        bp: 10,
        type: 'Fighting',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Lightning': {
        bp: 10,
        type: 'Electric',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Mindstorm': {
        bp: 10,
        type: 'Psychic',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Ooze': {
        bp: 10,
        type: 'Poison',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Overgrowth': {
        bp: 10,
        type: 'Grass',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Phantasm': {
        bp: 10,
        type: 'Ghost',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Quake': {
        bp: 10,
        type: 'Ground',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Rockfall': {
        bp: 10,
        type: 'Rock',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Starfall': {
        bp: 10,
        type: 'Fairy',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Steelspike': {
        bp: 10,
        type: 'Steel',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Strike': {
        bp: 10,
        type: 'Normal',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Max Wyrmwind': {
        bp: 10,
        type: 'Dragon',
        category: 'Physical',
        isMax: true,
        maxPower: 1,
    },
    'Meteor Assault': {
        bp: 150,
        type: 'Fighting',
        category: 'Physical',
        zp: 200,
        maxPower: 100,
    },
    'Meteor Beam': {
        bp: 120,
        type: 'Rock',
        category: 'Special',
        zp: 190,
        maxPower: 140,
    },
    'Misty Explosion': {
        bp: 100,
        type: 'Fairy',
        category: 'Special',
        target: 'allAdjacent',
        zp: 180,
        maxPower: 130,
    },
    'No Retreat': { bp: 0, type: 'Fighting' },
    Obstruct: { bp: 0, type: 'Dark', priority: 4 },
    Octolock: { bp: 0, type: 'Fighting' },
    Overdrive: {
        bp: 80,
        type: 'Electric',
        isSound: true,
        target: 'allAdjacentFoes',
        category: 'Special',
        zp: 160,
        maxPower: 130,
    },
    Poltergeist: {
        bp: 110,
        type: 'Ghost',
        category: 'Physical',
        zp: 185,
        maxPower: 140,
    },
    'Pyro Ball': {
        bp: 120,
        type: 'Fire',
        category: 'Physical',
        secondaries: true,
        isBullet: true,
        zp: 190,
        maxPower: 140,
    },
    'Rising Voltage': {
        bp: 70,
        type: 'Electric',
        category: 'Special',
        zp: 140,
        maxPower: 140,
    },
    'Scale Shot': {
        bp: 25,
        type: 'Dragon',
        category: 'Physical',
        multihit: [2, 5],
        zp: 140,
        maxPower: 130,
    },
    'Shell Side Arm': {
        bp: 90,
        type: 'Poison',
        category: 'Special',
        secondaries: true,
        zp: 175,
        maxPower: 90,
    },
    'Snap Trap': {
        bp: 35,
        type: 'Grass',
        makesContact: true,
        category: 'Physical',
        zp: 100,
        maxPower: 90,
    },
    'Snipe Shot': {
        bp: 80,
        type: 'Water',
        category: 'Special',
        zp: 160,
        maxPower: 130,
    },
    'Scorching Sands': {
        bp: 70,
        type: 'Ground',
        category: 'Special',
        secondaries: true,
        zp: 140,
        maxPower: 120,
    },
    'Skitter Smack': {
        bp: 70,
        type: 'Bug',
        category: 'Physical',
        makesContact: true,
        secondaries: true,
        zp: 140,
        maxPower: 120,
    },
    'Spirit Break': {
        bp: 75,
        type: 'Fairy',
        makesContact: true,
        category: 'Physical',
        secondaries: true,
        zp: 140,
        maxPower: 130,
    },
    'Steel Beam': {
        bp: 140,
        type: 'Steel',
        mindBlownRecoil: true,
        category: 'Special',
        zp: 200,
        maxPower: 140,
    },
    'Steel Roller': {
        bp: 130,
        type: 'Steel',
        category: 'Physical',
        makesContact: true,
        zp: 195,
        maxPower: 140,
    },
    'Strange Steam': {
        bp: 90,
        type: 'Fairy',
        category: 'Special',
        secondaries: true,
        zp: 175,
        maxPower: 130,
    },
    'Surging Strikes': {
        bp: 25,
        type: 'Water',
        category: 'Physical',
        makesContact: true,
        willCrit: true,
        isPunch: true,
        multihit: 3,
        zp: 140,
        maxPower: 130,
    },
    'Terrain Pulse': {
        bp: 50,
        type: 'Normal',
        category: 'Special',
        isPulse: true,
        zp: 160,
        maxPower: 130,
    },
    'Triple Axel': {
        bp: 20,
        type: 'Ice',
        category: 'Physical',
        makesContact: true,
        multihit: 3,
        multiaccuracy: true,
        zp: 120,
        maxPower: 140,
    },
    'Wicked Blow': {
        bp: 80,
        type: 'Dark',
        category: 'Physical',
        makesContact: true,
        willCrit: true,
        isPunch: true,
        zp: 160,
        maxPower: 130,
    },
    'Stuff Cheeks': { bp: 0, type: 'Normal' },
    'Tar Shot': { bp: 0, type: 'Rock' },
    Teatime: { bp: 0, type: 'Normal' },
    'Thunder Cage': {
        bp: 80,
        type: 'Electric',
        category: 'Special',
        zp: 160,
        maxPower: 130,
    },
    'Thunderous Kick': {
        bp: 90,
        type: 'Fighting',
        category: 'Physical',
        secondaries: true,
        makesContact: true,
        zp: 175,
        maxPower: 90,
    },
    '10,000,000 Volt Thunderbolt': { maxPower: 1 },
    Absorb: { maxPower: 90 },
    Accelerock: { maxPower: 90 },
    Acid: { maxPower: 70 },
    'Acid Downpour': { maxPower: 1 },
    'Acid Spray': { maxPower: 70 },
    Acrobatics: { maxPower: 110 },
    'Aerial Ace': { maxPower: 110 },
    Aeroblast: { maxPower: 130 },
    'Air Cutter': { maxPower: 110 },
    'Air Slash': { maxPower: 130 },
    'All-Out Pummeling': { maxPower: 1 },
    'Anchor Shot': { maxPower: 130 },
    'Ancient Power': { maxPower: 110 },
    'Aqua Jet': { maxPower: 90 },
    'Aqua Tail': { maxPower: 130 },
    'Arm Thrust': { maxPower: 70 },
    Assurance: { maxPower: 110 },
    Astonish: { maxPower: 90 },
    'Attack Order': { maxPower: 130 },
    'Aura Sphere': { maxPower: 90 },
    'Aurora Beam': { maxPower: 120 },
    Avalanche: { maxPower: 110 },
    Barrage: { maxPower: 90 },
    'Beak Blast': { maxPower: 130 },
    'Beat Up': { maxPower: 100 },
    Belch: { maxPower: 95 },
    Bide: { maxPower: 100 },
    Bind: { maxPower: 90 },
    Bite: { maxPower: 110 },
    'Black Hole Eclipse': { maxPower: 1 },
    'Blast Burn': { maxPower: 150 },
    'Blaze Kick': { maxPower: 130 },
    Blizzard: { maxPower: 140 },
    'Bloom Doom': { maxPower: 1 },
    'Blue Flare': { maxPower: 140 },
    'Body Slam': { maxPower: 130 },
    'Bolt Strike': { maxPower: 140 },
    'Bone Club': { maxPower: 120 },
    Bonemerang: { maxPower: 130 },
    'Bone Rush': { maxPower: 130 },
    Boomburst: { maxPower: 140 },
    Bounce: { maxPower: 130 },
    'Brave Bird': { maxPower: 140 },
    'Breakneck Blitz': { maxPower: 1 },
    'Brick Break': { maxPower: 90 },
    Brine: { maxPower: 120 },
    'Brutal Swing': { maxPower: 110 },
    Bubble: { maxPower: 90 },
    'Bubble Beam': { maxPower: 120 },
    'Bug Bite': { maxPower: 110 },
    'Bug Buzz': { maxPower: 130 },
    Bulldoze: { maxPower: 110 },
    'Bullet Punch': { maxPower: 90 },
    'Bullet Seed': { maxPower: 130 },
    'Burn Up': { maxPower: 140 },
    Catastropika: { maxPower: 1 },
    'Charge Beam': { maxPower: 100 },
    Chatter: { maxPower: 120 },
    'Chip Away': { maxPower: 120 },
    'Circle Throw': { maxPower: 80 },
    Clamp: { maxPower: 90 },
    'Clanging Scales': { maxPower: 140 },
    'Clangorous Soulblaze': { maxPower: 1 },
    'Clear Smog': { maxPower: 75 },
    'Close Combat': { maxPower: 95 },
    'Comet Punch': { maxPower: 100 },
    Confusion: { maxPower: 100 },
    Constrict: { maxPower: 90 },
    'Continental Crush': { maxPower: 1 },
    'Core Enforcer': { maxPower: 130 },
    'Corkscrew Crash': { maxPower: 1 },
    Counter: { maxPower: 75 },
    Covet: { maxPower: 110 },
    Crabhammer: { maxPower: 130 },
    'Cross Chop': { maxPower: 90 },
    'Cross Poison': { maxPower: 85 },
    Crunch: { maxPower: 130 },
    'Crush Claw': { maxPower: 130 },
    'Crush Grip': { maxPower: 140 },
    Cut: { maxPower: 100 },
    'Darkest Lariat': { maxPower: 130 },
    'Dark Pulse': { maxPower: 130 },
    'Dazzling Gleam': { maxPower: 130 },
    'Devastating Drake': { maxPower: 1 },
    'Diamond Storm': { maxPower: 130 },
    Dig: { maxPower: 130 },
    'Disarming Voice': { maxPower: 90 },
    Discharge: { maxPower: 130 },
    Dive: { maxPower: 130 },
    'Dizzy Punch': { maxPower: 120 },
    'Doom Desire': { maxPower: 140 },
    'Double-Edge': { maxPower: 140 },
    'Double Hit': { maxPower: 120 },
    'Double Iron Bash': { maxPower: 140 },
    'Double Kick': { maxPower: 80 },
    'Double Slap': { maxPower: 90 },
    'Draco Meteor': { maxPower: 140 },
    'Dragon Ascent': { maxPower: 140 },
    'Dragon Breath': { maxPower: 110 },
    'Dragon Claw': { maxPower: 130 },
    'Dragon Hammer': { maxPower: 130 },
    'Dragon Pulse': { maxPower: 130 },
    'Dragon Rage': { maxPower: 100 },
    'Dragon Rush': { maxPower: 130 },
    'Dragon Tail': { maxPower: 110 },
    'Draining Kiss': { maxPower: 100 },
    'Drain Punch': { maxPower: 90 },
    'Dream Eater': { maxPower: 130 },
    'Drill Peck': { maxPower: 130 },
    'Drill Run': { maxPower: 130 },
    'Dual Chop': { maxPower: 130 },
    'Dynamic Punch': { maxPower: 90 },
    'Earth Power': { maxPower: 130 },
    Earthquake: { maxPower: 130 },
    'Echoed Voice': { maxPower: 90 },
    'Egg Bomb': { maxPower: 130 },
    'Electro Ball': { maxPower: 130 },
    Electroweb: { maxPower: 110 },
    Ember: { maxPower: 90 },
    Endeavor: { maxPower: 130 },
    'Energy Ball': { maxPower: 130 },
    Eruption: { maxPower: 150 },
    Explosion: { maxPower: 150 },
    Extrasensory: { maxPower: 130 },
    'Extreme Speed': { maxPower: 130 },
    Facade: { maxPower: 120 },
    'Fairy Wind': { maxPower: 90 },
    'Fake Out': { maxPower: 90 },
    'False Swipe': { maxPower: 90 },
    Feint: { maxPower: 90 },
    'Feint Attack': { maxPower: 110 },
    'Fell Stinger': { maxPower: 100 },
    'Fiery Dance': { maxPower: 130 },
    'Final Gambit': { maxPower: 100 },
    'Fire Blast': { maxPower: 140 },
    'Fire Fang': { maxPower: 120 },
    'Fire Lash': { maxPower: 130 },
    'Fire Pledge': { maxPower: 130 },
    'Fire Punch': { maxPower: 130 },
    'Fire Spin': { maxPower: 90 },
    'First Impression': { maxPower: 130 },
    Fissure: { maxPower: 130 },
    Flail: { maxPower: 130 },
    'Flame Burst': { maxPower: 120 },
    'Flame Charge': { maxPower: 100 },
    'Flame Wheel': { maxPower: 110 },
    Flamethrower: { maxPower: 130 },
    'Flare Blitz': { maxPower: 140 },
    'Flash Cannon': { maxPower: 130 },
    'Fleur Cannon': { maxPower: 140 },
    Fling: { maxPower: 100 },
    Fly: { maxPower: 130 },
    'Flying Press': { maxPower: 90 },
    'Focus Blast': { maxPower: 95 },
    'Focus Punch': { maxPower: 100 },
    'Force Palm': { maxPower: 80 },
    'Foul Play': { maxPower: 130 },
    'Freeze-Dry': { maxPower: 120 },
    'Freeze Shock': { maxPower: 140 },
    'Frenzy Plant': { maxPower: 150 },
    'Frost Breath': { maxPower: 110 },
    Frustration: { maxPower: 130 },
    'Fury Attack': { maxPower: 90 },
    'Fury Cutter': { maxPower: 90 },
    'Fury Swipes': { maxPower: 100 },
    'Fusion Bolt': { maxPower: 130 },
    'Fusion Flare': { maxPower: 130 },
    'Future Sight': { maxPower: 140 },
    'Gear Grind': { maxPower: 130 },
    'Genesis Supernova': { maxPower: 1 },
    'Giga Drain': { maxPower: 130 },
    'Giga Impact': { maxPower: 150 },
    'Gigavolt Havoc': { maxPower: 1 },
    Glaciate: { maxPower: 120 },
    'Grass Knot': { maxPower: 130 },
    'Grass Pledge': { maxPower: 130 },
    'Guardian of Alola': { maxPower: 1 },
    Guillotine: { maxPower: 130 },
    'Gunk Shot': { maxPower: 95 },
    Gust: { maxPower: 90 },
    'Gyro Ball': { maxPower: 130 },
    'Hammer Arm': { maxPower: 90 },
    Headbutt: { maxPower: 120 },
    'Head Charge': { maxPower: 140 },
    'Head Smash': { maxPower: 150 },
    'Heart Stamp': { maxPower: 110 },
    'Heat Crash': { maxPower: 130 },
    'Heat Wave': { maxPower: 130 },
    'Heavy Slam': { maxPower: 130 },
    Hex: { maxPower: 120 },
    'Hidden Power': { maxPower: 110 },
    'Hidden Power Bug': { maxPower: 110 },
    'Hidden Power Dark': { maxPower: 110 },
    'Hidden Power Dragon': { maxPower: 110 },
    'Hidden Power Electric': { maxPower: 110 },
    'Hidden Power Fighting': { maxPower: 80 },
    'Hidden Power Fire': { maxPower: 110 },
    'Hidden Power Flying': { maxPower: 110 },
    'Hidden Power Ghost': { maxPower: 110 },
    'Hidden Power Grass': { maxPower: 110 },
    'Hidden Power Ground': { maxPower: 110 },
    'Hidden Power Ice': { maxPower: 110 },
    'Hidden Power Poison': { maxPower: 80 },
    'Hidden Power Psychic': { maxPower: 110 },
    'Hidden Power Rock': { maxPower: 110 },
    'Hidden Power Steel': { maxPower: 110 },
    'Hidden Power Water': { maxPower: 110 },
    'High Horsepower': { maxPower: 130 },
    'High Jump Kick': { maxPower: 95 },
    'Hold Back': { maxPower: 90 },
    'Horn Attack': { maxPower: 120 },
    'Horn Drill': { maxPower: 130 },
    'Horn Leech': { maxPower: 130 },
    Howl: { isSound: true },
    Hurricane: { maxPower: 140 },
    'Hydro Cannon': { maxPower: 150 },
    'Hydro Pump': { maxPower: 140 },
    'Hydro Vortex': { maxPower: 1 },
    'Hyper Beam': { maxPower: 150 },
    'Hyper Fang': { maxPower: 130 },
    'Hyperspace Fury': { maxPower: 130 },
    'Hyperspace Hole': { maxPower: 130 },
    'Hyper Voice': { maxPower: 130 },
    'Ice Ball': { maxPower: 90 },
    'Ice Beam': { maxPower: 130 },
    'Ice Burn': { maxPower: 140 },
    'Ice Fang': { maxPower: 120 },
    'Ice Hammer': { maxPower: 130 },
    'Ice Punch': { maxPower: 130 },
    'Ice Shard': { maxPower: 90 },
    'Icicle Crash': { maxPower: 130 },
    'Icicle Spear': { maxPower: 130 },
    'Icy Wind': { maxPower: 110 },
    Incinerate: { maxPower: 110 },
    Inferno: { maxPower: 130 },
    'Inferno Overdrive': { maxPower: 1 },
    Infestation: { maxPower: 90 },
    'Iron Head': { maxPower: 130 },
    'Iron Tail': { maxPower: 130 },
    Judgment: { maxPower: 130 },
    'Jump Kick': { maxPower: 90 },
    'Karate Chop': { maxPower: 75 },
    'Knock Off': { maxPower: 120 },
    'Land\'s Wrath': { maxPower: 130 },
    'Last Resort': { maxPower: 140 },
    'Lava Plume': { maxPower: 130 },
    Leafage: { maxPower: 90 },
    'Leaf Blade': { maxPower: 130 },
    'Leaf Storm': { maxPower: 140 },
    'Leaf Tornado': { maxPower: 120 },
    'Leech Life': { maxPower: 130 },
    'Let\'s Snuggle Forever': { maxPower: 1 },
    Lick: { maxPower: 90 },
    'Light of Ruin': { maxPower: 140 },
    'Light That Burns the Sky': { maxPower: 1 },
    Liquidation: { maxPower: 130 },
    'Low Kick': { maxPower: 100 },
    'Low Sweep': { maxPower: 85 },
    Lunge: { maxPower: 130 },
    'Luster Purge': { maxPower: 120 },
    'Mach Punch': { maxPower: 70 },
    'Magical Leaf': { maxPower: 110 },
    'Magma Storm': { maxPower: 130 },
    'Magnet Bomb': { maxPower: 110 },
    Magnitude: { maxPower: 140 },
    'Malicious Moonsault': { maxPower: 1 },
    'Mega Drain': { maxPower: 90 },
    Megahorn: { maxPower: 140 },
    'Mega Kick': { maxPower: 140 },
    'Mega Punch': { maxPower: 130 },
    'Menacing Moonraze Maelstrom': { maxPower: 1 },
    'Metal Burst': { maxPower: 100 },
    'Metal Claw': { maxPower: 100 },
    'Meteor Mash': { maxPower: 130 },
    'Mind Blown': { maxPower: 150 },
    'Mirror Coat': { maxPower: 100 },
    'Mirror Shot': { maxPower: 120 },
    'Mist Ball': { maxPower: 120 },
    Moonblast: { maxPower: 130 },
    'Moongeist Beam': { maxPower: 130 },
    'Mud Bomb': { maxPower: 120 },
    'Mud Shot': { maxPower: 110 },
    'Mud-Slap': { maxPower: 90 },
    'Muddy Water': { maxPower: 130 },
    'Multi-Attack': { bp: 120, maxPower: 95 },
    'Mystical Fire': { maxPower: 130 },
    'Natural Gift': { maxPower: 130 },
    'Nature\'s Madness': { maxPower: 100 },
    'Needle Arm': { maxPower: 110 },
    'Never-Ending Nightmare': { maxPower: 1 },
    'Night Daze': { maxPower: 130 },
    'Night Shade': { maxPower: 100 },
    'Night Slash': { maxPower: 120 },
    Nuzzle: { maxPower: 90 },
    'Oblivion Wing': { maxPower: 130 },
    'Oceanic Operetta': { maxPower: 1 },
    Octazooka: { maxPower: 120 },
    'Ominous Wind': { maxPower: 110 },
    'Origin Pulse': { maxPower: 140 },
    Outrage: { maxPower: 140 },
    Overheat: { maxPower: 140 },
    'Paleo Wave': { maxPower: 130 },
    'Parabolic Charge': { maxPower: 120 },
    Payback: { maxPower: 100 },
    'Pay Day': { maxPower: 90 },
    Peck: { maxPower: 90 },
    'Petal Blizzard': { maxPower: 130 },
    'Petal Dance': { maxPower: 140 },
    'Phantom Force': { maxPower: 130 },
    'Photon Geyser': { maxPower: 130 },
    'Pin Missile': { maxPower: 130 },
    'Plasma Fists': { maxPower: 130 },
    'Play Rough': { maxPower: 130 },
    Pluck: { maxPower: 110 },
    'Poison Fang': { maxPower: 75 },
    'Poison Jab': { maxPower: 90 },
    'Poison Sting': { maxPower: 70 },
    'Poison Tail': { maxPower: 75 },
    'Polar Flare': { maxPower: 130 },
    'Pollen Puff': { maxPower: 130 },
    Pound: { maxPower: 90 },
    'Powder Snow': { maxPower: 90 },
    'Power Gem': { maxPower: 130 },
    'Power Trip': { maxPower: 130 },
    'Power-Up Punch': { maxPower: 70 },
    'Power Whip': { maxPower: 140 },
    'Precipice Blades': { maxPower: 140 },
    Present: { maxPower: 100 },
    'Prismatic Laser': { maxPower: 150 },
    Psybeam: { maxPower: 120 },
    Psychic: { maxPower: 130 },
    'Psychic Fangs': { maxPower: 130 },
    'Psycho Boost': { maxPower: 140 },
    'Psycho Cut': { maxPower: 120 },
    Psyshock: { maxPower: 130 },
    Psystrike: { maxPower: 130 },
    Psywave: { maxPower: 100 },
    'Pulverizing Pancake': { maxPower: 1 },
    Punishment: { maxPower: 130 },
    Pursuit: { maxPower: 90 },
    'Quick Attack': { maxPower: 90 },
    Rage: { maxPower: 90 },
    'Rapid Spin': { bp: 50, secondaries: true, maxPower: 100 },
    'Razor Leaf': { maxPower: 110 },
    'Razor Shell': { maxPower: 130 },
    'Razor Wind': { maxPower: 130 },
    'Relic Song': { maxPower: 130 },
    Retaliate: { maxPower: 120 },
    Return: { maxPower: 130 },
    'Revelation Dance': { maxPower: 130 },
    Revenge: { maxPower: 80 },
    Reversal: { maxPower: 100 },
    'Roar of Time': { maxPower: 150 },
    'Rock Blast': { maxPower: 130 },
    'Rock Climb': { maxPower: 130 },
    'Rock Slide': { maxPower: 130 },
    'Rock Smash': { maxPower: 70 },
    'Rock Throw': { maxPower: 100 },
    'Rock Tomb': { maxPower: 110 },
    'Rock Wrecker': { maxPower: 150 },
    'Rolling Kick': { maxPower: 80 },
    Rollout: { maxPower: 90 },
    Round: { maxPower: 110 },
    'Sacred Fire': { maxPower: 130 },
    'Sacred Sword': { maxPower: 90 },
    'Sand Tomb': { maxPower: 90 },
    'Savage Spin-Out': { maxPower: 1 },
    Scald: { maxPower: 130 },
    Scratch: { maxPower: 90 },
    'Searing Shot': { maxPower: 130 },
    'Searing Sunraze Smash': { maxPower: 1 },
    'Secret Power': { maxPower: 120 },
    'Secret Sword': { maxPower: 90 },
    'Seed Bomb': { maxPower: 130 },
    'Seed Flare': { maxPower: 140 },
    'Seismic Toss': { maxPower: 75 },
    'Self-Destruct': { maxPower: 150 },
    'Shadow Ball': { maxPower: 130 },
    'Shadow Bone': { maxPower: 130 },
    'Shadow Claw': { maxPower: 120 },
    'Shadow Force': { maxPower: 140 },
    'Shadow Punch': { maxPower: 110 },
    'Shadow Sneak': { maxPower: 90 },
    'Shadow Strike': { maxPower: 130 },
    'Shattered Psyche': { maxPower: 1 },
    'Sheer Cold': { maxPower: 130 },
    'Shell Trap': { maxPower: 150 },
    'Shock Wave': { maxPower: 110 },
    'Signal Beam': { maxPower: 130 },
    'Silver Wind': { maxPower: 110 },
    'Sinister Arrow Raid': { maxPower: 1 },
    'Skull Bash': { maxPower: 140 },
    'Sky Attack': { maxPower: 140 },
    'Sky Drop': { maxPower: 110 },
    'Sky Uppercut': { maxPower: 90 },
    Slam: { maxPower: 130 },
    Slash: { maxPower: 120 },
    Sludge: { maxPower: 85 },
    'Sludge Bomb': { maxPower: 90 },
    'Sludge Wave': { maxPower: 90 },
    'Smack Down': { maxPower: 100 },
    'Smart Strike': { maxPower: 120 },
    'Smelling Salts': { maxPower: 120 },
    Smog: { maxPower: 70 },
    Snarl: { maxPower: 110 },
    Snore: { maxPower: 100 },
    'Solar Beam': { maxPower: 140 },
    'Solar Blade': { maxPower: 140 },
    'Sonic Boom': { maxPower: 100 },
    'Soul-Stealing 7-Star Strike': { maxPower: 1 },
    'Spacial Rend': { maxPower: 130 },
    Spark: { maxPower: 120 },
    'Sparkling Aria': { maxPower: 130 },
    'Spectral Thief': { maxPower: 130 },
    'Spike Cannon': { maxPower: 120 },
    'Spirit Shackle': { maxPower: 130 },
    'Spit Up': { maxPower: 100 },
    'Splintered Stormshards': { maxPower: 1 },
    'Steam Eruption': { maxPower: 140 },
    Steamroller: { maxPower: 120 },
    'Steel Wing': { maxPower: 120 },
    'Stoked Sparksurfer': { maxPower: 1 },
    Stomp: { maxPower: 120 },
    'Stomping Tantrum': { maxPower: 130 },
    'Stone Edge': { maxPower: 130 },
    'Stored Power': { maxPower: 130 },
    'Storm Throw': { maxPower: 80 },
    Strength: { maxPower: 130 },
    'Struggle Bug': { maxPower: 100 },
    Submission: { maxPower: 90 },
    'Subzero Slammer': { maxPower: 1 },
    'Sucker Punch': { maxPower: 120 },
    'Sunsteel Strike': { maxPower: 130 },
    'Super Fang': { maxPower: 100 },
    Superpower: { maxPower: 95 },
    'Supersonic Skystrike': { maxPower: 1 },
    Surf: { maxPower: 130 },
    Swift: { maxPower: 110 },
    Synchronoise: { maxPower: 140 },
    Tackle: { maxPower: 90 },
    'Tail Slap': { maxPower: 130 },
    'Take Down': { maxPower: 130 },
    'Techno Blast': { maxPower: 140 },
    'Tectonic Rage': { maxPower: 1 },
    Thief: { maxPower: 110 },
    'Thousand Arrows': { maxPower: 130 },
    'Thousand Waves': { maxPower: 130 },
    Thrash: { maxPower: 140 },
    'Throat Chop': { maxPower: 130 },
    Thunder: { maxPower: 140 },
    Thunderbolt: { maxPower: 130 },
    'Thunder Fang': { maxPower: 120 },
    'Thunder Punch': { maxPower: 130 },
    'Thunder Shock': { maxPower: 90 },
    'Tri Attack': { maxPower: 130 },
    'Triple Kick': { maxPower: 80 },
    'Trop Kick': { maxPower: 120 },
    'Trump Card': { maxPower: 130 },
    Twineedle: { maxPower: 100 },
    'Twinkle Tackle': { maxPower: 1 },
    Twister: { maxPower: 90 },
    'U-turn': { maxPower: 120 },
    Uproar: { maxPower: 130 },
    'Vacuum Wave': { maxPower: 70 },
    'V-create': { maxPower: 150 },
    Venoshock: { maxPower: 85 },
    'Vine Whip': { maxPower: 100 },
    'Vise Grip': { maxPower: 110 },
    'Vital Throw': { maxPower: 85 },
    'Volt Switch': { maxPower: 120 },
    'Volt Tackle': { maxPower: 140 },
    'Wake-Up Slap': { maxPower: 85 },
    Waterfall: { maxPower: 130 },
    'Water Gun': { maxPower: 90 },
    'Water Pledge': { maxPower: 130 },
    'Water Pulse': { maxPower: 110 },
    'Water Shuriken': { maxPower: 90 },
    'Water Spout': { maxPower: 150 },
    'Weather Ball': { maxPower: 130 },
    Whirlpool: { maxPower: 90 },
    'Wild Charge': { maxPower: 130 },
    'Wing Attack': { maxPower: 110 },
    'Wood Hammer': { maxPower: 140 },
    Wrap: { maxPower: 90 },
    'Wring Out': { maxPower: 140 },
    'X-Scissor': { maxPower: 130 },
    'Zap Cannon': { maxPower: 140 },
    'Zen Headbutt': { maxPower: 130 },
    'Zing Zap': { maxPower: 130 },
};
const SS = (0, util_1.extend)(true, {}, SM, SS_PATCH);
const LGPE_MOVES = [
    'Baddy Bad',
    'Bouncy Bubble',
    'Buzzy Buzz',
    'Freezy Frost',
    'Glitzy Glow',
    'Sappy Seed',
    'Sizzly Slide',
    'Sparkly Swirl',
    'Zippy Zap',
    'Floaty Fall',
    'Pika Papow',
    'Splishy Splash',
    'Veevee Volley',
];
for (const m of LGPE_MOVES) {
    delete SS[m];
}
const SV_PATCH = {
    'Aerial Ace': { isSlicing: true },
    Aeroblast: { isWind: true },
    'Air Cutter': { isSlicing: true, isWind: true },
    'Air Slash': { isSlicing: true },
    'Behemoth Blade': { isSlicing: true },
    Blizzard: { isWind: true },
    'Cross Poison': { isSlicing: true },
    Cut: { isSlicing: true },
    'Fairy Wind': { isWind: true },
    'Fury Cutter': { isSlicing: true },
    'Glacial Lance': { bp: 120, zp: 190 },
    'Grassy Glide': { bp: 55, zp: 100, maxPower: 110 },
    Gust: { isWind: true },
    'Heat Wave': { isWind: true },
    Hurricane: { isWind: true },
    'Icy Wind': { isWind: true },
    'Leaf Blade': { isSlicing: true },
    'Luster Purge': { bp: 95, zp: 175, maxPower: 130 },
    'Mist Ball': { bp: 95, zp: 175, maxPower: 130 },
    'Night Slash': { isSlicing: true },
    'Petal Blizzard': { isWind: true },
    'Psycho Cut': { isSlicing: true },
    'Razor Leaf': { isSlicing: true },
    'Razor Shell': { isSlicing: true },
    'Sacred Sword': { isSlicing: true },
    'Secret Sword': { isSlicing: true },
    Sandstorm: { isWind: true },
    Slash: { isSlicing: true },
    'Solar Blade': { isSlicing: true },
    Tailwind: { isWind: true },
    Twister: { isWind: true },
    Whirlwind: { isWind: true },
    'Wicked Blow': { bp: 75, zp: 140 },
    'X-Scissor': { isSlicing: true },
    'Aqua Cutter': {
        bp: 70,
        type: 'Water',
        category: 'Physical',
        zp: 140,
        maxPower: 120,
        isSlicing: true,
    },
    'Alluring Voice': {
        bp: 80,
        type: 'Fairy',
        category: 'Special',
        zp: 160,
        maxPower: 130,
        secondaries: true,
        isSound: true,
    },
    'Aqua Step': {
        bp: 80,
        type: 'Water',
        category: 'Physical',
        zp: 160,
        maxPower: 130,
        secondaries: true,
        makesContact: true,
    },
    'Armor Cannon': {
        bp: 120,
        type: 'Fire',
        category: 'Special',
        zp: 190,
        maxPower: 140,
    },
    'Axe Kick': {
        bp: 120,
        type: 'Fighting',
        category: 'Physical',
        zp: 190,
        maxPower: 95,
        secondaries: true,
        hasCrashDamage: true,
        makesContact: true,
    },
    'Barb Barrage': {
        bp: 60,
        type: 'Poison',
        category: 'Physical',
        zp: 120,
        maxPower: 80,
        secondaries: true,
    },
    'Bitter Blade': {
        bp: 90,
        type: 'Fire',
        category: 'Physical',
        zp: 175,
        maxPower: 130,
        makesContact: true,
        isSlicing: true,
        drain: [1, 2],
    },
    'Bitter Malice': {
        bp: 75,
        type: 'Ghost',
        category: 'Special',
        zp: 140,
        maxPower: 130,
        secondaries: true,
    },
    'Blazing Torque': {
        bp: 80,
        type: 'Fire',
        category: 'Physical',
        zp: 160,
        maxPower: 130,
        secondaries: true,
    },
    'Bleakwind Storm': {
        bp: 100,
        type: 'Flying',
        category: 'Special',
        zp: 180,
        maxPower: 130,
        secondaries: true,
        isWind: true,
        target: 'allAdjacentFoes',
    },
    'Blood Moon': {
        bp: 140,
        type: 'Normal',
        category: 'Special',
        zp: 200,
        maxPower: 140,
    },
    'Burning Bulwark': { bp: 0, type: 'Fire', priority: 4 },
    'Ceaseless Edge': {
        bp: 65,
        type: 'Dark',
        category: 'Physical',
        zp: 120,
        maxPower: 120,
        makesContact: true,
        isSlicing: true,
        secondaries: true,
    },
    'Chilling Water': {
        bp: 50,
        type: 'Water',
        category: 'Special',
        zp: 100,
        maxPower: 100,
        secondaries: true,
    },
    'Chilly Reception': {
        bp: 0,
        type: 'Ice',
        category: 'Status',
    },
    'Chloroblast': {
        bp: 150,
        type: 'Grass',
        mindBlownRecoil: true,
        category: 'Special',
        zp: 200,
        maxPower: 150,
    },
    'Collision Course': {
        bp: 100,
        type: 'Fighting',
        category: 'Physical',
        zp: 180,
        maxPower: 90,
        makesContact: true,
    },
    'Combat Torque': {
        bp: 100,
        type: 'Fighting',
        category: 'Physical',
        zp: 180,
        maxPower: 90,
        secondaries: true,
    },
    Comeuppance: {
        bp: 0,
        type: 'Dark',
        category: 'Physical',
        zp: 100,
        maxPower: 100,
        makesContact: true,
    },
    Doodle: {
        bp: 0,
        type: 'Normal',
        category: 'Status',
    },
    'Double Shock': {
        bp: 120,
        type: 'Electric',
        category: 'Physical',
        zp: 190,
        maxPower: 140,
        makesContact: true,
    },
    'Dire Claw': {
        bp: 80,
        type: 'Poison',
        category: 'Physical',
        zp: 160,
        maxPower: 90,
        makesContact: true,
        secondaries: true,
    },
    'Dragon Cheer': { bp: 0, type: 'Dragon' },
    'Electro Drift': {
        bp: 100,
        type: 'Electric',
        category: 'Special',
        zp: 180,
        maxPower: 130,
        makesContact: true,
    },
    'Electro Shot': {
        bp: 130,
        type: 'Electric',
        category: 'Special',
        zp: 195,
        maxPower: 140,
    },
    'Esper Wing': {
        bp: 80,
        type: 'Psychic',
        category: 'Special',
        zp: 160,
        maxPower: 130,
        secondaries: true,
    },
    'Fickle Beam': {
        bp: 80,
        type: 'Dragon',
        category: 'Special',
        zp: 160,
        maxPower: 130,
    },
    'Fillet Away': {
        bp: 0,
        type: 'Normal',
        category: 'Status',
    },
    'Flower Trick': {
        bp: 70,
        type: 'Grass',
        category: 'Physical',
        willCrit: true,
        zp: 140,
        maxPower: 120,
    },
    'Gigaton Hammer': {
        bp: 160,
        type: 'Steel',
        category: 'Physical',
        zp: 200,
        maxPower: 150,
    },
    'Glaive Rush': {
        bp: 120,
        type: 'Dragon',
        category: 'Physical',
        zp: 190,
        maxPower: 140,
        makesContact: true,
    },
    'Hard Press': {
        bp: 0,
        type: 'Steel',
        category: 'Physical',
        zp: 100,
        maxPower: 100,
        makesContact: true,
    },
    'Headlong Rush': {
        bp: 120,
        type: 'Ground',
        category: 'Physical',
        zp: 190,
        maxPower: 140,
        makesContact: true,
        isPunch: true,
    },
    'Hydro Steam': {
        bp: 80,
        type: 'Water',
        category: 'Special',
        zp: 160,
        maxPower: 130,
    },
    'Hyper Drill': {
        bp: 100,
        type: 'Normal',
        category: 'Physical',
        zp: 180,
        maxPower: 130,
        makesContact: true,
        breaksProtect: true,
    },
    'Ice Spinner': {
        bp: 80,
        type: 'Ice',
        category: 'Physical',
        zp: 160,
        maxPower: 130,
        makesContact: true,
    },
    'Infernal Parade': {
        bp: 60,
        type: 'Ghost',
        category: 'Special',
        zp: 120,
        maxPower: 110,
        secondaries: true,
    },
    'Ivy Cudgel': {
        bp: 100,
        type: 'Grass',
        category: 'Physical',
        zp: 180,
        maxPower: 130,
    },
    'Jet Punch': {
        bp: 60,
        type: 'Water',
        category: 'Physical',
        zp: 120,
        maxPower: 110,
        makesContact: true,
        isPunch: true,
        priority: 1,
    },
    'Kowtow Cleave': {
        bp: 85,
        type: 'Dark',
        category: 'Physical',
        zp: 160,
        maxPower: 130,
        makesContact: true,
        isSlicing: true,
    },
    'Last Respects': {
        bp: 50,
        type: 'Ghost',
        category: 'Physical',
        zp: 100,
        maxPower: 100,
    },
    'Lumina Crash': {
        bp: 80,
        type: 'Psychic',
        category: 'Special',
        zp: 160,
        maxPower: 130,
        secondaries: true,
    },
    'Lunar Blessing': {
        bp: 0,
        type: 'Psychic',
        category: 'Status',
    },
    'Magical Torque': {
        bp: 100,
        type: 'Fairy',
        category: 'Physical',
        zp: 180,
        maxPower: 130,
        secondaries: true,
    },
    'Make It Rain': {
        bp: 120,
        type: 'Steel',
        category: 'Special',
        zp: 190,
        maxPower: 140,
        target: 'allAdjacentFoes',
        self: { boosts: { spa: -1 } },
    },
    'Malignant Chain': {
        bp: 100,
        type: 'Poison',
        category: 'Special',
        zp: 180,
        maxPower: 90,
        secondaries: true,
    },
    'Matcha Gotcha': {
        bp: 80,
        type: 'Grass',
        category: 'Special',
        target: 'allAdjacentFoes',
        zp: 160,
        maxPower: 130,
        secondaries: true,
        drain: [1, 2],
    },
    'Mighty Cleave': {
        bp: 95,
        type: 'Rock',
        category: 'Physical',
        zp: 175,
        maxPower: 130,
        makesContact: true,
        isSlicing: true,
    },
    'Mortal Spin': {
        bp: 30,
        type: 'Poison',
        category: 'Physical',
        zp: 100,
        maxPower: 70,
        makesContact: true,
        secondaries: true,
        target: 'allAdjacentFoes',
    },
    'Mountain Gale': {
        bp: 100,
        type: 'Ice',
        category: 'Physical',
        zp: 180,
        maxPower: 130,
        secondaries: true,
    },
    'Mystical Power': {
        bp: 70,
        type: 'Psychic',
        category: 'Special',
        zp: 140,
        maxPower: 120,
        secondaries: true,
    },
    'Noxious Torque': {
        bp: 100,
        type: 'Poison',
        category: 'Physical',
        zp: 180,
        maxPower: 90,
        secondaries: true,
    },
    'Order Up': {
        bp: 80,
        type: 'Dragon',
        category: 'Physical',
        zp: 160,
        maxPower: 130,
        isPulse: true,
    },
    'Population Bomb': {
        bp: 20,
        type: 'Normal',
        category: 'Physical',
        zp: 100,
        maxPower: 90,
        makesContact: true,
        isSlicing: true,
        multihit: 10,
        multiaccuracy: true,
    },
    Pounce: {
        bp: 50,
        type: 'Bug',
        category: 'Physical',
        zp: 100,
        maxPower: 100,
        makesContact: true,
        secondaries: true,
    },
    'Power Shift': {
        bp: 0,
        type: 'Normal',
        category: 'Status',
    },
    'Psychic Noise': {
        bp: 75,
        type: 'Psychic',
        category: 'Special',
        zp: 140,
        maxPower: 130,
        secondaries: true,
        isSound: true,
    },
    Psyblade: {
        bp: 80,
        type: 'Psychic',
        category: 'Physical',
        zp: 160,
        maxPower: 130,
        makesContact: true,
        isSlicing: true,
    },
    'Psyshield Bash': {
        bp: 70,
        type: 'Psychic',
        category: 'Physical',
        zp: 140,
        maxPower: 120,
        makesContact: true,
        secondaries: true,
    },
    'Rage Fist': {
        bp: 50,
        type: 'Ghost',
        category: 'Physical',
        zp: 100,
        maxPower: 100,
        makesContact: true,
        isPunch: true,
    },
    'Raging Bull': {
        bp: 90,
        type: 'Normal',
        category: 'Physical',
        zp: 175,
        maxPower: 130,
        makesContact: true,
    },
    'Raging Fury': {
        bp: 120,
        type: 'Fire',
        category: 'Physical',
        zp: 190,
        maxPower: 140,
    },
    'Revival Blessing': {
        bp: 0,
        type: 'Normal',
        category: 'Status',
    },
    Ruination: {
        bp: 0,
        type: 'Dark',
        category: 'Special',
        zp: 100,
        maxPower: 100,
    },
    'Salt Cure': {
        bp: 40,
        type: 'Rock',
        category: 'Physical',
        zp: 100,
        maxPower: 90,
        secondaries: true,
    },
    'Sandsear Storm': {
        bp: 100,
        type: 'Ground',
        category: 'Special',
        zp: 180,
        maxPower: 130,
        secondaries: true,
        isWind: true,
        target: 'allAdjacentFoes',
    },
    'Shed Tail': {
        bp: 0,
        type: 'Normal',
        category: 'Status',
    },
    Shelter: {
        bp: 0,
        type: 'Steel',
        category: 'Status',
    },
    'Silk Trap': {
        bp: 0,
        type: 'Bug',
        category: 'Status',
        priority: 4,
    },
    Snowscape: {
        bp: 0,
        type: 'Ice',
        category: 'Status',
    },
    'Spicy Extract': {
        bp: 0,
        type: 'Grass',
        category: 'Status',
    },
    'Spin Out': {
        bp: 100,
        type: 'Steel',
        category: 'Physical',
        zp: 180,
        maxPower: 130,
        makesContact: true,
    },
    'Springtide Storm': {
        bp: 100,
        type: 'Fairy',
        category: 'Special',
        zp: 180,
        maxPower: 130,
        secondaries: true,
        isWind: true,
        target: 'allAdjacentFoes',
    },
    'Stone Axe': {
        bp: 65,
        type: 'Rock',
        category: 'Physical',
        zp: 120,
        maxPower: 120,
        makesContact: true,
        isSlicing: true,
        secondaries: true,
    },
    'Supercell Slam': {
        bp: 100,
        type: 'Electric',
        category: 'Physical',
        zp: 180,
        maxPower: 130,
        makesContact: true,
        hasCrashDamage: true,
    },
    'Syrup Bomb': {
        bp: 60,
        type: 'Grass',
        category: 'Special',
        zp: 120,
        maxPower: 110,
        isBullet: true,
        secondaries: true,
    },
    'Tachyon Cutter': {
        bp: 50,
        type: 'Steel',
        category: 'Special',
        zp: 180,
        maxPower: 140,
        multihit: 2,
        isSlicing: true,
    },
    'Take Heart': {
        bp: 0,
        type: 'Psychic',
        category: 'Status',
    },
    'Temper Flare': {
        bp: 75,
        type: 'Fire',
        category: 'Physical',
        zp: 140,
        maxPower: 130,
        makesContact: true,
    },
    'Tera Blast': {
        bp: 80,
        type: 'Normal',
        category: 'Special',
        zp: 160,
        maxPower: 130,
    },
    'Tera Starstorm': {
        bp: 120,
        type: 'Normal',
        category: 'Special',
        zp: 190,
        maxPower: 140,
    },
    'Thunderclap': {
        bp: 70,
        type: 'Electric',
        category: 'Special',
        zp: 140,
        maxPower: 120,
        priority: 1,
    },
    'Tidy Up': {
        bp: 0,
        type: 'Normal',
        category: 'Status',
    },
    'Torch Song': {
        bp: 80,
        type: 'Fire',
        category: 'Special',
        zp: 160,
        maxPower: 130,
        secondaries: true,
        isSound: true,
    },
    Trailblaze: {
        bp: 50,
        type: 'Grass',
        category: 'Physical',
        zp: 100,
        maxPower: 100,
        secondaries: true,
        makesContact: true,
    },
    'Triple Arrows': {
        bp: 90,
        type: 'Fighting',
        category: 'Physical',
        zp: 175,
        maxPower: 90,
        secondaries: true,
    },
    'Triple Dive': {
        bp: 30,
        type: 'Water',
        category: 'Physical',
        zp: 100,
        maxPower: 90,
        makesContact: true,
        multihit: 3,
    },
    'Twin Beam': {
        bp: 40,
        type: 'Psychic',
        category: 'Special',
        zp: 100,
        maxPower: 90,
        multihit: 2,
    },
    'Upper Hand': {
        bp: 65,
        type: 'Fighting',
        category: 'Physical',
        zp: 120,
        maxPower: 85,
        makesContact: true,
        secondaries: true,
        priority: 3,
    },
    'Victory Dance': {
        bp: 0,
        type: 'Fighting',
        category: 'Status',
    },
    'Wave Crash': {
        bp: 120,
        type: 'Water',
        category: 'Physical',
        zp: 190,
        maxPower: 140,
        makesContact: true,
        recoil: [33, 100],
    },
    'Wicked Torque': {
        bp: 80,
        type: 'Dark',
        category: 'Physical',
        zp: 160,
        maxPower: 130,
        secondaries: true,
    },
    'Wildbolt Storm': {
        bp: 100,
        type: 'Electric',
        category: 'Special',
        zp: 180,
        maxPower: 130,
        secondaries: true,
        isWind: true,
        target: 'allAdjacentFoes',
    },
};
const ZA_PATCH = {
    'Nihil Light': {
        bp: 100,
        type: 'Dragon',
        category: 'Special',
        zp: 180,
        maxPower: 130,
        target: 'allAdjacentFoes',
        ignoreDefensive: true,
    },
};
const SV = (0, util_1.extend)(true, {}, SS, SV_PATCH, ZA_PATCH);
const CHAMPIONS_LIST = Object.keys(SV).filter(m => ![
    '10,000,000 Volt Thunderbolt',
    'Absorb',
    'Acid',
    'Acid Downpour',
    'Aeroblast',
    'All-Out Pummeling',
    'Anchor Shot',
    'Arm Thrust',
    'Aromatherapy',
    'Assist',
    'Astonish',
    'Astral Barrage',
    'Attack Order',
    'Aurora Beam',
    'Autotomize',
    'Baddy Bad',
    'Barrage',
    'Barrier',
    'Behemoth Bash',
    'Behemoth Blade',
    'Bestow',
    'Bide',
    'Black Hole Eclipse',
    'Blazing Torque',
    'Bleakwind Storm',
    'Blood Moon',
    'Bloom Doom',
    'Blue Flare',
    'Bolt Beak',
    'Bolt Strike',
    'Bone Club',
    'Bonemerang',
    'Bouncy Bubble',
    'Branch Poke',
    'Breakneck Blitz',
    'Brine',
    'Bubble',
    'Bubble Beam',
    'Burning Bulwark',
    'Buzzy Buzz',
    'Camouflage',
    'Captivate',
    'Catastropika',
    'Celebrate',
    'Chatter',
    'Chip Away',
    'Chloroblast',
    'Clamp',
    'Clangorous Soulblaze',
    'Collision Course',
    'Combat Torque',
    'Comet Punch',
    'Confide',
    'Confusion',
    'Constrict',
    'Continental Crush',
    'Core Enforcer',
    'Corkscrew Crash',
    'Crafty Shield',
    'Cut',
    'Dark Void',
    'Defend Order',
    'Defense Curl',
    'Devastating Drake',
    'Diamond Storm',
    'Disarming Voice',
    'Dizzy Punch',
    'Doom Desire',
    'Double Iron Bash',
    'Double Kick',
    'Double Slap',
    'Dragon Ascent',
    'Dragon Breath',
    'Dragon Hammer',
    'Dragon Rage',
    'Dream Eater',
    'Dual Chop',
    'Dynamax Cannon',
    'Echoed Voice',
    'Egg Bomb',
    'Electro Drift',
    'Embargo',
    'Ember',
    'Esper Wing',
    'Eternabeam',
    'Extreme Evoboost',
    'Fairy Wind',
    'False Surrender',
    'False Swipe',
    'Feint Attack',
    'Fiery Wrath',
    'Fillet Away',
    'Fire Pledge',
    'Fishious Rend',
    'Flame Burst',
    'Flame Wheel',
    'Flash',
    'Fleur Cannon',
    'Floaty Fall',
    'Floral Healing',
    'Flower Shield',
    'Force Palm',
    'Foresight',
    'Freeze Shock',
    'Freezing Glare',
    'Freezy Frost',
    'Frustration',
    'Fury Attack',
    'Fury Cutter',
    'Fury Swipes',
    'Fusion Bolt',
    'Fusion Flare',
    'G-Max Befuddle',
    'G-Max Centiferno',
    'G-Max Cannonade',
    'G-Max Chi Strike',
    'G-Max Cuddle',
    'G-Max Depletion',
    'G-Max Drum Solo',
    'G-Max Fireball',
    'G-Max Finale',
    'G-Max Foam Burst',
    'G-Max Gold Rush',
    'G-Max Gravitas',
    'G-Max Hydrosnipe',
    'G-Max Malodor',
    'G-Max Meltdown',
    'G-Max One Blow',
    'G-Max Rapid Flow',
    'G-Max Replenish',
    'G-Max Resonance',
    'G-Max Sandblast',
    'G-Max Smite',
    'G-Max Snooze',
    'G-Max Steelsurge',
    'G-Max Stonesurge',
    'G-Max Stun Shock',
    'G-Max Sweetness',
    'G-Max Tartness',
    'G-Max Terror',
    'G-Max Vine Lash',
    'G-Max Volcalith',
    'G-Max Volt Crash',
    'G-Max Wildfire',
    'G-Max Wind Rage',
    'Gear Grind',
    'Gear Up',
    'Genesis Supernova',
    'Geomancy',
    'Gigavolt Havoc',
    'Glacial Lance',
    'Glaciate',
    'Glitzy Glow',
    'Grass Pledge',
    'Grass Whistle',
    'Growl',
    'Grudge',
    'Guardian of Alola',
    'Gust',
    'Hail',
    'Happy Hour',
    'Harden',
    'Head Charge',
    'Headbutt',
    'Heal Block',
    'Heal Order',
    'Heart Stamp',
    'Heart Swap',
    'Hidden Power',
    'Hidden Power Bug',
    'Hidden Power Dark',
    'Hidden Power Dragon',
    'Hidden Power Electric',
    'Hidden Power Fighting',
    'Hidden Power Fire',
    'Hidden Power Flying',
    'Hidden Power Ghost',
    'Hidden Power Grass',
    'Hidden Power Ground',
    'Hidden Power Ice',
    'Hidden Power Poison',
    'Hidden Power Psychic',
    'Hidden Power Rock',
    'Hidden Power Steel',
    'Hidden Power Water',
    'Hold Back',
    'Hold Hands',
    'Hone Claws',
    'Horn Attack',
    'Hydro Steam',
    'Hydro Vortex',
    'Hyper Drill',
    'Hyper Fang',
    'Hyperspace Fury',
    'Hyperspace Hole',
    'Ice Ball',
    'Ice Burn',
    'Incinerate',
    'Inferno Overdrive',
    'Ion Deluge',
    'Ivy Cudgel',
    'Judgment',
    'Jump Kick',
    'Jungle Healing',
    'Karate Chop',
    'Kinesis',
    'Land\'s Wrath',
    'Laser Focus',
    'Leaf Tornado',
    'Leafage',
    'Leer',
    'Let\'s Snuggle Forever',
    'Lick',
    'Light That Burns the Sky',
    'Lovely Kiss',
    'Lucky Chant',
    'Lunar Blessing',
    'Lunar Dance',
    'Magic Coat',
    'Magical Leaf',
    'Magical Torque',
    'Magnet Bomb',
    'Magnitude',
    'Malicious Moonsault',
    'Malignant Chain',
    'Mat Block',
    'Max Airstream',
    'Max Darkness',
    'Max Flare',
    'Max Flutterby',
    'Max Geyser',
    'Max Guard',
    'Max Hailstorm',
    'Max Knuckle',
    'Max Lightning',
    'Max Mindstorm',
    'Max Ooze',
    'Max Overgrowth',
    'Max Phantasm',
    'Max Quake',
    'Max Rockfall',
    'Max Starfall',
    'Max Steelspike',
    'Max Strike',
    'Max Wyrmwind',
    'Me First',
    'Meditate',
    'Mega Drain',
    'Mega Punch',
    'Menacing Moonraze Maelstrom',
    'Metal Claw',
    'Metronome',
    'Mighty Cleave',
    'Mimic',
    'Mind Blown',
    'Mind Reader',
    'Miracle Eye',
    'Mirror Move',
    'Mirror Shot',
    'Mist',
    'Moongeist Beam',
    'Mud Bomb',
    'Mud Sport',
    'Multi-Attack',
    'Mystical Power',
    'Natural Gift',
    'Nature Power',
    'Nature\'s Madness',
    'Needle Arm',
    'Never-Ending Nightmare',
    'Nightmare',
    'Nihil Light',
    'Noxious Torque',
    'Oblivion Wing',
    'Obstruct',
    'Oceanic Operetta',
    'Octazooka',
    'Odor Sleuth',
    'Ominous Wind',
    'Origin Pulse',
    'Pay Day',
    'Peck',
    'Photon Geyser',
    'Pika Papow',
    'Plasma Fists',
    'Play Nice',
    'Poison Gas',
    'Poison Sting',
    'Poison Tail',
    'Pound',
    'Powder',
    'Powder Snow',
    'Power Shift',
    'Power-Up Punch',
    'Precipice Blades',
    'Present',
    'Prismatic Laser',
    'Psybeam',
    'Psyblade',
    'Psycho Boost',
    'Psycho Shift',
    'Psystrike',
    'Psywave',
    'Pulverizing Pancake',
    'Punishment',
    'Purify',
    'Pursuit',
    'Rage',
    'Razor Leaf',
    'Razor Wind',
    'Refresh',
    'Relic Song',
    'Retaliate',
    'Return',
    'Revelation Dance',
    'Revenge',
    'Roar of Time',
    'Rock Climb',
    'Rock Smash',
    'Rock Throw',
    'Rolling Kick',
    'Rollout',
    'Rototiller',
    'Ruination',
    'Sacred Fire',
    'Sand Attack',
    'Sandsear Storm',
    'Sappy Seed',
    'Savage Spin-Out',
    'Scratch',
    'Searing Shot',
    'Searing Sunraze Smash',
    'Secret Power',
    'Secret Sword',
    'Seed Flare',
    'Shadow Bone',
    'Shadow Force',
    'Sharpen',
    'Shattered Psyche',
    'Shell Trap',
    'Shock Wave',
    'Shore Up',
    'Signal Beam',
    'Silk Trap',
    'Silver Wind',
    'Sinister Arrow Raid',
    'Sizzly Slide',
    'Sketch',
    'Skull Bash',
    'Sky Drop',
    'Sky Uppercut',
    'Slam',
    'Sludge',
    'Smelling Salts',
    'Smog',
    'Smokescreen',
    'Snatch',
    'Soft-Boiled',
    'Sonic Boom',
    'Soul-Stealing 7-Star Strike',
    'Spacial Rend',
    'Spark',
    'Sparkly Swirl',
    'Spectral Thief',
    'Spider Web',
    'Spike Cannon',
    'Spin Out',
    'Splash',
    'Splintered Stormshards',
    'Splishy Splash',
    'Spore',
    'Spotlight',
    'Springtide Storm',
    'Steam Eruption',
    'Steamroller',
    'Stoked Sparksurfer',
    'Stomp',
    'Strange Steam',
    'Strength',
    'Submission',
    'Subzero Slammer',
    'Sunsteel Strike',
    'Supersonic',
    'Supersonic Skystrike',
    'Surging Strikes',
    'Swift',
    'Synchronoise',
    'Tachyon Cutter',
    'Tackle',
    'Tail Glow',
    'Tail Whip',
    'Take Down',
    'Take Heart',
    'Tar Shot',
    'Techno Blast',
    'Tectonic Rage',
    'Telekinesis',
    'Teleport',
    'Tera Blast',
    'Tera Starstorm',
    'Thousand Arrows',
    'Thousand Waves',
    'Thunder Shock',
    'Thunderclap',
    'Thunderous Kick',
    'Triple Dive',
    'Triple Kick',
    'Trump Card',
    'Twineedle',
    'Twinkle Tackle',
    'Twister',
    'V-create',
    'Veevee Volley',
    'Venom Drench',
    'Victory Dance',
    'Vine Whip',
    'Vise Grip',
    'Vital Throw',
    'Wake-Up Slap',
    'Water Gun',
    'Water Pledge',
    'Water Sport',
    'Wicked Blow',
    'Wicked Torque',
    'Wildbolt Storm',
    'Wing Attack',
    'Withdraw',
    'Work Up',
    'Wring Out',
    'Zippy Zap',
].includes(m));
const CHAMPIONS_PATCH = {
    'Anchor Shot': { bp: 90 },
    'Apple Acid': { bp: 90 },
    'Astral Barrage': { bp: 110 },
    'Beak Blast': { bp: 120 },
    'Blood Moon': { bp: 130 },
    'Bolt Beak': { bp: 80 },
    'Bone Rush': { bp: 30 },
    'Crush Claw': { isSlicing: true },
    'Dire Claw': { isSlicing: true },
    'Double Shock': { isPunch: true },
    'Dragon Claw': { isSlicing: true },
    'Dragon Cheer': { isSound: true },
    'Dragon Hammer': { bp: 100 },
    'Fire Lash': { bp: 90 },
    'First Impression': { bp: 100 },
    'Fishious Rend': { bp: 80 },
    'Gear Grind': { bp: 60 },
    'Grav Apple': { bp: 90 },
    'Hyper Drill': { bp: 120 },
    'Infernal Parade': { bp: 65 },
    'Make It Rain': { self: { boosts: { spa: -2 } } },
    'Metal Claw': { isSlicing: true },
    'Meteor Assault': { bp: 170 },
    'Mountain Gale': { bp: 120 },
    'Night Daze': { bp: 90 },
    'Psyshield Bash': { bp: 90 },
    'Revelation Dance': { bp: 100 },
    'Shadow Claw': { isSlicing: true },
    'Slash': { bp: 80 },
    'Snap Trap': { type: 'Steel' },
    'Snipe Shot': { bp: 85 },
    'Spirit Shackle': { bp: 90 },
    'Triple Dive': { bp: 35 },
    'Trop Kick': { bp: 85 },
};
const CHAMPIONS = (0, util_1.extend)(true, {}, Object.fromEntries(CHAMPIONS_LIST.map(m => [m, SV[m]])), CHAMPIONS_PATCH);
delete CHAMPIONS['Freeze-Dry'].secondaries;
exports.MOVES = [CHAMPIONS, RBY, GSC, ADV, DPP, BW, XY, SM, SS, SV];
class Moves {
    constructor(gen) {
        this.gen = gen;
    }
    get(id) {
        return MOVES_BY_ID[this.gen][id];
    }
    *[Symbol.iterator]() {
        for (const id in MOVES_BY_ID[this.gen]) {
            yield this.get(id);
        }
    }
}
exports.Moves = Moves;
class Move {
    constructor(name, data, gen) {
        this.kind = 'Move';
        this.id = (0, util_1.toID)(name);
        this.name = name;
        this.flags = {};
        if (data.makesContact)
            this.flags.contact = 1;
        if (data.isPunch)
            this.flags.punch = 1;
        if (data.isBite)
            this.flags.bite = 1;
        if (data.isBullet)
            this.flags.bullet = 1;
        if (data.isSound)
            this.flags.sound = 1;
        if (data.isPulse)
            this.flags.pulse = 1;
        if (data.isSlicing)
            this.flags.slicing = 1;
        if (data.isWind)
            this.flags.wind = 1;
        (0, util_1.assignWithout)(this, data, Move.FLAGS);
        this.basePower = data.bp;
        if (data.zp)
            this.zMove = { basePower: data.zp };
        if (data.maxPower)
            this.maxMove = { basePower: data.maxPower };
        if (!this.category && gen >= 4)
            this.category = 'Status';
        if (this.struggleRecoil)
            delete this.recoil;
    }
}
Move.FLAGS = new Set([
    'bp',
    'makesContact',
    'isPunch',
    'isBite',
    'isBullet',
    'isSound',
    'isPulse',
    'zp',
    'maxPower',
    'isSlicing',
    'isWind',
]);
const MOVES_BY_ID = [];
let gen = 0;
for (const moves of exports.MOVES) {
    const map = {};
    for (const move in moves) {
        const data = moves[move];
        const m = new Move(move, data, gen);
        map[m.id] = m;
    }
    MOVES_BY_ID.push(map);
    gen++;
}
//# sourceMappingURL=moves.js.map
};
modules["data/natures"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const util_1 = require("../util");
exports.NATURES = {
    Adamant: ['atk', 'spa'],
    Bashful: ['spa', 'spa'],
    Bold: ['def', 'atk'],
    Brave: ['atk', 'spe'],
    Calm: ['spd', 'atk'],
    Careful: ['spd', 'spa'],
    Docile: ['def', 'def'],
    Gentle: ['spd', 'def'],
    Hardy: ['atk', 'atk'],
    Hasty: ['spe', 'def'],
    Impish: ['def', 'spa'],
    Jolly: ['spe', 'spa'],
    Lax: ['def', 'spd'],
    Lonely: ['atk', 'def'],
    Mild: ['spa', 'def'],
    Modest: ['spa', 'atk'],
    Naive: ['spe', 'spd'],
    Naughty: ['atk', 'spd'],
    Quiet: ['spa', 'spe'],
    Quirky: ['spd', 'spd'],
    Rash: ['spa', 'spd'],
    Relaxed: ['def', 'spe'],
    Sassy: ['spd', 'spe'],
    Serious: ['spe', 'spe'],
    Timid: ['spe', 'atk'],
};
class Natures {
    get(id) {
        return NATURES_BY_ID[id];
    }
    *[Symbol.iterator]() {
        for (const id in NATURES_BY_ID) {
            yield this.get(id);
        }
    }
}
exports.Natures = Natures;
class Nature {
    constructor(name, [plus, minus]) {
        this.kind = 'Nature';
        this.id = (0, util_1.toID)(name);
        this.name = name;
        this.plus = plus;
        this.minus = minus;
    }
}
const NATURES_BY_ID = {};
for (const nature in exports.NATURES) {
    const n = new Nature(nature, exports.NATURES[nature]);
    NATURES_BY_ID[n.id] = n;
}
//# sourceMappingURL=natures.js.map
};
modules["data/index"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const abilities_1 = require("./abilities");
const items_1 = require("./items");
const moves_1 = require("./moves");
const species_1 = require("./species");
const types_1 = require("./types");
const natures_1 = require("./natures");
exports.Generations = new (class {
    get(gen) {
        return new Generation(gen);
    }
})();
class Generation {
    constructor(num) {
        this.num = num;
        this.abilities = new abilities_1.Abilities(num);
        this.items = new items_1.Items(num);
        this.moves = new moves_1.Moves(num);
        this.species = new species_1.Species(num);
        this.types = new types_1.Types(num);
        this.natures = new natures_1.Natures();
    }
}
//# sourceMappingURL=index.js.map
};
modules["data/interface"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
//# sourceMappingURL=interface.js.map
};
modules["data/species"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const util_1 = require("../util");
function removeAttr(set, pokemon, attr) {
    delete set[pokemon][attr];
}
const RBY = {
    Abra: {
        types: ['Psychic'],
        bs: { hp: 25, at: 20, df: 15, sl: 105, sp: 90 },
        weightkg: 19.5,
        nfe: true,
    },
    Aerodactyl: {
        types: ['Rock', 'Flying'],
        bs: { hp: 80, at: 105, df: 65, sl: 60, sp: 130 },
        weightkg: 59,
    },
    Alakazam: {
        types: ['Psychic'],
        bs: { hp: 55, at: 50, df: 45, sl: 135, sp: 120 },
        weightkg: 48,
    },
    Arbok: {
        types: ['Poison'],
        bs: { hp: 60, at: 85, df: 69, sl: 65, sp: 80 },
        weightkg: 65,
    },
    Arcanine: {
        types: ['Fire'],
        bs: { hp: 90, at: 110, df: 80, sl: 80, sp: 95 },
        weightkg: 155,
    },
    Articuno: {
        types: ['Ice', 'Flying'],
        bs: { hp: 90, at: 85, df: 100, sl: 125, sp: 85 },
        weightkg: 55.4,
    },
    Beedrill: {
        types: ['Bug', 'Poison'],
        bs: { hp: 65, at: 80, df: 40, sl: 45, sp: 75 },
        weightkg: 29.5,
    },
    Bellsprout: {
        types: ['Grass', 'Poison'],
        bs: { hp: 50, at: 75, df: 35, sl: 70, sp: 40 },
        weightkg: 4,
        nfe: true,
    },
    Blastoise: {
        types: ['Water'],
        bs: { hp: 79, at: 83, df: 100, sl: 85, sp: 78 },
        weightkg: 85.5,
    },
    Bulbasaur: {
        types: ['Grass', 'Poison'],
        bs: { hp: 45, at: 49, df: 49, sl: 65, sp: 45 },
        weightkg: 6.9,
        nfe: true,
    },
    Butterfree: {
        types: ['Bug', 'Flying'],
        bs: { hp: 60, at: 45, df: 50, sl: 80, sp: 70 },
        weightkg: 32,
    },
    Caterpie: {
        types: ['Bug'],
        bs: { hp: 45, at: 30, df: 35, sl: 20, sp: 45 },
        weightkg: 2.9,
        nfe: true,
    },
    Chansey: {
        types: ['Normal'],
        bs: { hp: 250, at: 5, df: 5, sl: 105, sp: 50 },
        weightkg: 34.6,
    },
    Charizard: {
        types: ['Fire', 'Flying'],
        bs: { hp: 78, at: 84, df: 78, sl: 85, sp: 100 },
        weightkg: 90.5,
    },
    Charmander: {
        types: ['Fire'],
        bs: { hp: 39, at: 52, df: 43, sl: 50, sp: 65 },
        weightkg: 8.5,
        nfe: true,
    },
    Charmeleon: {
        types: ['Fire'],
        bs: { hp: 58, at: 64, df: 58, sl: 65, sp: 80 },
        weightkg: 19,
        nfe: true,
    },
    Clefable: {
        types: ['Normal'],
        bs: { hp: 95, at: 70, df: 73, sl: 85, sp: 60 },
        weightkg: 40,
    },
    Clefairy: {
        types: ['Normal'],
        bs: { hp: 70, at: 45, df: 48, sl: 60, sp: 35 },
        weightkg: 7.5,
        nfe: true,
    },
    Cloyster: {
        types: ['Water', 'Ice'],
        bs: { hp: 50, at: 95, df: 180, sl: 85, sp: 70 },
        weightkg: 132.5,
    },
    Cubone: {
        types: ['Ground'],
        bs: { hp: 50, at: 50, df: 95, sl: 40, sp: 35 },
        weightkg: 6.5,
        nfe: true,
    },
    Dewgong: {
        types: ['Water', 'Ice'],
        bs: { hp: 90, at: 70, df: 80, sl: 95, sp: 70 },
        weightkg: 120,
    },
    Diglett: {
        types: ['Ground'],
        bs: { hp: 10, at: 55, df: 25, sl: 45, sp: 95 },
        weightkg: 0.8,
        nfe: true,
    },
    Ditto: {
        types: ['Normal'],
        bs: { hp: 48, at: 48, df: 48, sl: 48, sp: 48 },
        weightkg: 4,
    },
    Dodrio: {
        types: ['Normal', 'Flying'],
        bs: { hp: 60, at: 110, df: 70, sl: 60, sp: 100 },
        weightkg: 85.2,
    },
    Doduo: {
        types: ['Normal', 'Flying'],
        bs: { hp: 35, at: 85, df: 45, sl: 35, sp: 75 },
        weightkg: 39.2,
        nfe: true,
    },
    Dragonair: {
        types: ['Dragon'],
        bs: { hp: 61, at: 84, df: 65, sl: 70, sp: 70 },
        weightkg: 16.5,
        nfe: true,
    },
    Dragonite: {
        types: ['Dragon', 'Flying'],
        bs: { hp: 91, at: 134, df: 95, sl: 100, sp: 80 },
        weightkg: 210,
    },
    Dratini: {
        types: ['Dragon'],
        bs: { hp: 41, at: 64, df: 45, sl: 50, sp: 50 },
        weightkg: 3.3,
        nfe: true,
    },
    Drowzee: {
        types: ['Psychic'],
        bs: { hp: 60, at: 48, df: 45, sl: 90, sp: 42 },
        weightkg: 32.4,
        nfe: true,
    },
    Dugtrio: {
        types: ['Ground'],
        bs: { hp: 35, at: 80, df: 50, sl: 70, sp: 120 },
        weightkg: 33.3,
    },
    Eevee: {
        types: ['Normal'],
        bs: { hp: 55, at: 55, df: 50, sl: 65, sp: 55 },
        weightkg: 6.5,
        nfe: true,
    },
    Ekans: {
        types: ['Poison'],
        bs: { hp: 35, at: 60, df: 44, sl: 40, sp: 55 },
        weightkg: 6.9,
        nfe: true,
    },
    Electabuzz: {
        types: ['Electric'],
        bs: { hp: 65, at: 83, df: 57, sl: 85, sp: 105 },
        weightkg: 30,
    },
    Electrode: {
        types: ['Electric'],
        bs: { hp: 60, at: 50, df: 70, sl: 80, sp: 140 },
        weightkg: 66.6,
    },
    Exeggcute: {
        types: ['Grass', 'Psychic'],
        bs: { hp: 60, at: 40, df: 80, sl: 60, sp: 40 },
        weightkg: 2.5,
        nfe: true,
    },
    Exeggutor: {
        types: ['Grass', 'Psychic'],
        bs: { hp: 95, at: 95, df: 85, sl: 125, sp: 55 },
        weightkg: 120,
    },
    'Farfetch\u2019d': {
        types: ['Normal', 'Flying'],
        bs: { hp: 52, at: 65, df: 55, sl: 58, sp: 60 },
        weightkg: 15,
    },
    Fearow: {
        types: ['Normal', 'Flying'],
        bs: { hp: 65, at: 90, df: 65, sl: 61, sp: 100 },
        weightkg: 38,
    },
    Flareon: {
        types: ['Fire'],
        bs: { hp: 65, at: 130, df: 60, sl: 110, sp: 65 },
        weightkg: 25,
    },
    Gastly: {
        types: ['Ghost', 'Poison'],
        bs: { hp: 30, at: 35, df: 30, sl: 100, sp: 80 },
        weightkg: 0.1,
        nfe: true,
    },
    Gengar: {
        types: ['Ghost', 'Poison'],
        bs: { hp: 60, at: 65, df: 60, sl: 130, sp: 110 },
        weightkg: 40.5,
    },
    Geodude: {
        types: ['Rock', 'Ground'],
        bs: { hp: 40, at: 80, df: 100, sl: 30, sp: 20 },
        weightkg: 20,
        nfe: true,
    },
    Gloom: {
        types: ['Grass', 'Poison'],
        bs: { hp: 60, at: 65, df: 70, sl: 85, sp: 40 },
        weightkg: 8.6,
        nfe: true,
    },
    Golbat: {
        types: ['Poison', 'Flying'],
        bs: { hp: 75, at: 80, df: 70, sl: 75, sp: 90 },
        weightkg: 55,
    },
    Goldeen: {
        types: ['Water'],
        bs: { hp: 45, at: 67, df: 60, sl: 50, sp: 63 },
        weightkg: 15,
        nfe: true,
    },
    Golduck: {
        types: ['Water'],
        bs: { hp: 80, at: 82, df: 78, sl: 80, sp: 85 },
        weightkg: 76.6,
    },
    Golem: {
        types: ['Rock', 'Ground'],
        bs: { hp: 80, at: 110, df: 130, sl: 55, sp: 45 },
        weightkg: 300,
    },
    Graveler: {
        types: ['Rock', 'Ground'],
        bs: { hp: 55, at: 95, df: 115, sl: 45, sp: 35 },
        weightkg: 105,
        nfe: true,
    },
    Grimer: {
        types: ['Poison'],
        bs: { hp: 80, at: 80, df: 50, sl: 40, sp: 25 },
        weightkg: 30,
        nfe: true,
    },
    Growlithe: {
        types: ['Fire'],
        bs: { hp: 55, at: 70, df: 45, sl: 50, sp: 60 },
        weightkg: 19,
        nfe: true,
    },
    Gyarados: {
        types: ['Water', 'Flying'],
        bs: { hp: 95, at: 125, df: 79, sl: 100, sp: 81 },
        weightkg: 235,
    },
    Haunter: {
        types: ['Ghost', 'Poison'],
        bs: { hp: 45, at: 50, df: 45, sl: 115, sp: 95 },
        weightkg: 0.1,
        nfe: true,
    },
    Hitmonchan: {
        types: ['Fighting'],
        bs: { hp: 50, at: 105, df: 79, sl: 35, sp: 76 },
        weightkg: 50.2,
    },
    Hitmonlee: {
        types: ['Fighting'],
        bs: { hp: 50, at: 120, df: 53, sl: 35, sp: 87 },
        weightkg: 49.8,
    },
    Horsea: {
        types: ['Water'],
        bs: { hp: 30, at: 40, df: 70, sl: 70, sp: 60 },
        weightkg: 8,
        nfe: true,
    },
    Hypno: {
        types: ['Psychic'],
        bs: { hp: 85, at: 73, df: 70, sl: 115, sp: 67 },
        weightkg: 75.6,
    },
    Ivysaur: {
        types: ['Grass', 'Poison'],
        bs: { hp: 60, at: 62, df: 63, sl: 80, sp: 60 },
        weightkg: 13,
        nfe: true,
    },
    Jigglypuff: {
        types: ['Normal'],
        bs: { hp: 115, at: 45, df: 20, sl: 25, sp: 20 },
        weightkg: 5.5,
        nfe: true,
    },
    Jolteon: {
        types: ['Electric'],
        bs: { hp: 65, at: 65, df: 60, sl: 110, sp: 130 },
        weightkg: 24.5,
    },
    Jynx: {
        types: ['Ice', 'Psychic'],
        bs: { hp: 65, at: 50, df: 35, sl: 95, sp: 95 },
        weightkg: 40.6,
    },
    Kabuto: {
        types: ['Rock', 'Water'],
        bs: { hp: 30, at: 80, df: 90, sl: 45, sp: 55 },
        weightkg: 11.5,
        nfe: true,
    },
    Kabutops: {
        types: ['Rock', 'Water'],
        bs: { hp: 60, at: 115, df: 105, sl: 70, sp: 80 },
        weightkg: 40.5,
    },
    Kadabra: {
        types: ['Psychic'],
        bs: { hp: 40, at: 35, df: 30, sl: 120, sp: 105 },
        weightkg: 56.5,
        nfe: true,
    },
    Kakuna: {
        types: ['Bug', 'Poison'],
        bs: { hp: 45, at: 25, df: 50, sl: 25, sp: 35 },
        weightkg: 10,
        nfe: true,
    },
    Kangaskhan: {
        types: ['Normal'],
        bs: { hp: 105, at: 95, df: 80, sl: 40, sp: 90 },
        weightkg: 80,
    },
    Kingler: {
        types: ['Water'],
        bs: { hp: 55, at: 130, df: 115, sl: 50, sp: 75 },
        weightkg: 60,
    },
    Koffing: {
        types: ['Poison'],
        bs: { hp: 40, at: 65, df: 95, sl: 60, sp: 35 },
        weightkg: 1,
        nfe: true,
    },
    Krabby: {
        types: ['Water'],
        bs: { hp: 30, at: 105, df: 90, sl: 25, sp: 50 },
        weightkg: 6.5,
        nfe: true,
    },
    Lapras: {
        types: ['Water', 'Ice'],
        bs: { hp: 130, at: 85, df: 80, sl: 95, sp: 60 },
        weightkg: 220,
    },
    Lickitung: {
        types: ['Normal'],
        bs: { hp: 90, at: 55, df: 75, sl: 60, sp: 30 },
        weightkg: 65.5,
    },
    Machamp: {
        types: ['Fighting'],
        bs: { hp: 90, at: 130, df: 80, sl: 65, sp: 55 },
        weightkg: 130,
    },
    Machoke: {
        types: ['Fighting'],
        bs: { hp: 80, at: 100, df: 70, sl: 50, sp: 45 },
        weightkg: 70.5,
        nfe: true,
    },
    Machop: {
        types: ['Fighting'],
        bs: { hp: 70, at: 80, df: 50, sl: 35, sp: 35 },
        weightkg: 19.5,
        nfe: true,
    },
    Magikarp: {
        types: ['Water'],
        bs: { hp: 20, at: 10, df: 55, sl: 20, sp: 80 },
        weightkg: 10,
        nfe: true,
    },
    Magmar: {
        types: ['Fire'],
        bs: { hp: 65, at: 95, df: 57, sl: 85, sp: 93 },
        weightkg: 44.5,
    },
    Magnemite: {
        types: ['Electric'],
        bs: { hp: 25, at: 35, df: 70, sl: 95, sp: 45 },
        weightkg: 6,
        nfe: true,
    },
    Magneton: {
        types: ['Electric'],
        bs: { hp: 50, at: 60, df: 95, sl: 120, sp: 70 },
        weightkg: 60,
    },
    Mankey: {
        types: ['Fighting'],
        bs: { hp: 40, at: 80, df: 35, sl: 35, sp: 70 },
        weightkg: 28,
        nfe: true,
    },
    Marowak: {
        types: ['Ground'],
        bs: { hp: 60, at: 80, df: 110, sl: 50, sp: 45 },
        weightkg: 45,
    },
    Meowth: {
        types: ['Normal'],
        bs: { hp: 40, at: 45, df: 35, sl: 40, sp: 90 },
        weightkg: 4.2,
        nfe: true,
    },
    Metapod: {
        types: ['Bug'],
        bs: { hp: 50, at: 20, df: 55, sl: 25, sp: 30 },
        weightkg: 9.9,
        nfe: true,
    },
    Mew: {
        types: ['Psychic'],
        bs: { hp: 100, at: 100, df: 100, sl: 100, sp: 100 },
        weightkg: 4,
    },
    Mewtwo: {
        types: ['Psychic'],
        bs: { hp: 106, at: 110, df: 90, sl: 154, sp: 130 },
        weightkg: 122,
    },
    Moltres: {
        types: ['Fire', 'Flying'],
        bs: { hp: 90, at: 100, df: 90, sl: 125, sp: 90 },
        weightkg: 60,
    },
    'Mr. Mime': {
        types: ['Psychic'],
        bs: { hp: 40, at: 45, df: 65, sl: 100, sp: 90 },
        weightkg: 54.5,
    },
    Muk: {
        types: ['Poison'],
        bs: { hp: 105, at: 105, df: 75, sl: 65, sp: 50 },
        weightkg: 30,
    },
    Nidoking: {
        types: ['Poison', 'Ground'],
        bs: { hp: 81, at: 92, df: 77, sl: 75, sp: 85 },
        weightkg: 62,
    },
    Nidoqueen: {
        types: ['Poison', 'Ground'],
        bs: { hp: 90, at: 82, df: 87, sl: 75, sp: 76 },
        weightkg: 60,
    },
    'Nidoran-F': {
        types: ['Poison'],
        bs: { hp: 55, at: 47, df: 52, sl: 40, sp: 41 },
        weightkg: 7,
        nfe: true,
    },
    'Nidoran-M': {
        types: ['Poison'],
        bs: { hp: 46, at: 57, df: 40, sl: 40, sp: 50 },
        weightkg: 9,
        nfe: true,
    },
    Nidorina: {
        types: ['Poison'],
        bs: { hp: 70, at: 62, df: 67, sl: 55, sp: 56 },
        weightkg: 20,
        nfe: true,
    },
    Nidorino: {
        types: ['Poison'],
        bs: { hp: 61, at: 72, df: 57, sl: 55, sp: 65 },
        weightkg: 19.5,
        nfe: true,
    },
    Ninetales: {
        types: ['Fire'],
        bs: { hp: 73, at: 76, df: 75, sl: 100, sp: 100 },
        weightkg: 19.9,
    },
    Oddish: {
        types: ['Grass', 'Poison'],
        bs: { hp: 45, at: 50, df: 55, sl: 75, sp: 30 },
        weightkg: 5.4,
        nfe: true,
    },
    Omanyte: {
        types: ['Rock', 'Water'],
        bs: { hp: 35, at: 40, df: 100, sl: 90, sp: 35 },
        weightkg: 7.5,
        nfe: true,
    },
    Omastar: {
        types: ['Rock', 'Water'],
        bs: { hp: 70, at: 60, df: 125, sl: 115, sp: 55 },
        weightkg: 35,
    },
    Onix: {
        types: ['Rock', 'Ground'],
        bs: { hp: 35, at: 45, df: 160, sl: 30, sp: 70 },
        weightkg: 210,
    },
    Paras: {
        types: ['Bug', 'Grass'],
        bs: { hp: 35, at: 70, df: 55, sl: 55, sp: 25 },
        weightkg: 5.4,
        nfe: true,
    },
    Parasect: {
        types: ['Bug', 'Grass'],
        bs: { hp: 60, at: 95, df: 80, sl: 80, sp: 30 },
        weightkg: 29.5,
    },
    Persian: {
        types: ['Normal'],
        bs: { hp: 65, at: 70, df: 60, sl: 65, sp: 115 },
        weightkg: 32,
    },
    Pidgeot: {
        types: ['Normal', 'Flying'],
        bs: { hp: 83, at: 80, df: 75, sl: 70, sp: 91 },
        weightkg: 39.5,
    },
    Pidgeotto: {
        types: ['Normal', 'Flying'],
        bs: { hp: 63, at: 60, df: 55, sl: 50, sp: 71 },
        weightkg: 30,
        nfe: true,
    },
    Pidgey: {
        types: ['Normal', 'Flying'],
        bs: { hp: 40, at: 45, df: 40, sl: 35, sp: 56 },
        weightkg: 1.8,
        nfe: true,
    },
    Pikachu: {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 30, sl: 50, sp: 90 },
        weightkg: 6,
        nfe: true,
    },
    Pinsir: {
        types: ['Bug'],
        bs: { hp: 65, at: 125, df: 100, sl: 55, sp: 85 },
        weightkg: 55,
    },
    Poliwag: {
        types: ['Water'],
        bs: { hp: 40, at: 50, df: 40, sl: 40, sp: 90 },
        weightkg: 12.4,
        nfe: true,
    },
    Poliwhirl: {
        types: ['Water'],
        bs: { hp: 65, at: 65, df: 65, sl: 50, sp: 90 },
        weightkg: 20,
        nfe: true,
    },
    Poliwrath: {
        types: ['Water', 'Fighting'],
        bs: { hp: 90, at: 85, df: 95, sl: 70, sp: 70 },
        weightkg: 54,
    },
    Ponyta: {
        types: ['Fire'],
        bs: { hp: 50, at: 85, df: 55, sl: 65, sp: 90 },
        weightkg: 30,
        nfe: true,
    },
    Porygon: {
        types: ['Normal'],
        bs: { hp: 65, at: 60, df: 70, sl: 75, sp: 40 },
        weightkg: 36.5,
    },
    Primeape: {
        types: ['Fighting'],
        bs: { hp: 65, at: 105, df: 60, sl: 60, sp: 95 },
        weightkg: 32,
    },
    Psyduck: {
        types: ['Water'],
        bs: { hp: 50, at: 52, df: 48, sl: 50, sp: 55 },
        weightkg: 19.6,
        nfe: true,
    },
    Raichu: {
        types: ['Electric'],
        bs: { hp: 60, at: 90, df: 55, sl: 90, sp: 100 },
        weightkg: 30,
    },
    Rapidash: {
        types: ['Fire'],
        bs: { hp: 65, at: 100, df: 70, sl: 80, sp: 105 },
        weightkg: 95,
    },
    Raticate: {
        types: ['Normal'],
        bs: { hp: 55, at: 81, df: 60, sl: 50, sp: 97 },
        weightkg: 18.5,
    },
    Rattata: {
        types: ['Normal'],
        bs: { hp: 30, at: 56, df: 35, sl: 25, sp: 72 },
        weightkg: 3.5,
        nfe: true,
    },
    Rhydon: {
        types: ['Ground', 'Rock'],
        bs: { hp: 105, at: 130, df: 120, sl: 45, sp: 40 },
        weightkg: 120,
    },
    Rhyhorn: {
        types: ['Ground', 'Rock'],
        bs: { hp: 80, at: 85, df: 95, sl: 30, sp: 25 },
        weightkg: 115,
        nfe: true,
    },
    Sandshrew: {
        types: ['Ground'],
        bs: { hp: 50, at: 75, df: 85, sl: 30, sp: 40 },
        weightkg: 12,
        nfe: true,
    },
    Sandslash: {
        types: ['Ground'],
        bs: { hp: 75, at: 100, df: 110, sl: 55, sp: 65 },
        weightkg: 29.5,
    },
    Scyther: {
        types: ['Bug', 'Flying'],
        bs: { hp: 70, at: 110, df: 80, sl: 55, sp: 105 },
        weightkg: 56,
    },
    Seadra: {
        types: ['Water'],
        bs: { hp: 55, at: 65, df: 95, sl: 95, sp: 85 },
        weightkg: 25,
    },
    Seaking: {
        types: ['Water'],
        bs: { hp: 80, at: 92, df: 65, sl: 80, sp: 68 },
        weightkg: 39,
    },
    Seel: {
        types: ['Water'],
        bs: { hp: 65, at: 45, df: 55, sl: 70, sp: 45 },
        weightkg: 90,
        nfe: true,
    },
    Shellder: {
        types: ['Water'],
        bs: { hp: 30, at: 65, df: 100, sl: 45, sp: 40 },
        weightkg: 4,
        nfe: true,
    },
    Slowbro: {
        types: ['Water', 'Psychic'],
        bs: { hp: 95, at: 75, df: 110, sl: 80, sp: 30 },
        weightkg: 78.5,
    },
    Slowpoke: {
        types: ['Water', 'Psychic'],
        bs: { hp: 90, at: 65, df: 65, sl: 40, sp: 15 },
        weightkg: 36,
        nfe: true,
    },
    Snorlax: {
        types: ['Normal'],
        bs: { hp: 160, at: 110, df: 65, sl: 65, sp: 30 },
        weightkg: 460,
    },
    Spearow: {
        types: ['Normal', 'Flying'],
        bs: { hp: 40, at: 60, df: 30, sl: 31, sp: 70 },
        weightkg: 2,
        nfe: true,
    },
    Squirtle: {
        types: ['Water'],
        bs: { hp: 44, at: 48, df: 65, sl: 50, sp: 43 },
        weightkg: 9,
        nfe: true,
    },
    Starmie: {
        types: ['Water', 'Psychic'],
        bs: { hp: 60, at: 75, df: 85, sl: 100, sp: 115 },
        weightkg: 80,
    },
    Staryu: {
        types: ['Water'],
        bs: { hp: 30, at: 45, df: 55, sl: 70, sp: 85 },
        weightkg: 34.5,
        nfe: true,
    },
    Tangela: {
        types: ['Grass'],
        bs: { hp: 65, at: 55, df: 115, sl: 100, sp: 60 },
        weightkg: 35,
    },
    Tauros: {
        types: ['Normal'],
        bs: { hp: 75, at: 100, df: 95, sl: 70, sp: 110 },
        weightkg: 88.4,
    },
    Tentacool: {
        types: ['Water', 'Poison'],
        bs: { hp: 40, at: 40, df: 35, sl: 100, sp: 70 },
        weightkg: 45.5,
        nfe: true,
    },
    Tentacruel: {
        types: ['Water', 'Poison'],
        bs: { hp: 80, at: 70, df: 65, sl: 120, sp: 100 },
        weightkg: 55,
    },
    Vaporeon: {
        types: ['Water'],
        bs: { hp: 130, at: 65, df: 60, sl: 110, sp: 65 },
        weightkg: 29,
    },
    Venomoth: {
        types: ['Bug', 'Poison'],
        bs: { hp: 70, at: 65, df: 60, sl: 90, sp: 90 },
        weightkg: 12.5,
    },
    Venonat: {
        types: ['Bug', 'Poison'],
        bs: { hp: 60, at: 55, df: 50, sl: 40, sp: 45 },
        weightkg: 30,
        nfe: true,
    },
    Venusaur: {
        types: ['Grass', 'Poison'],
        bs: { hp: 80, at: 82, df: 83, sl: 100, sp: 80 },
        weightkg: 100,
    },
    Victreebel: {
        types: ['Grass', 'Poison'],
        bs: { hp: 80, at: 105, df: 65, sl: 100, sp: 70 },
        weightkg: 15.5,
    },
    Vileplume: {
        types: ['Grass', 'Poison'],
        bs: { hp: 75, at: 80, df: 85, sl: 100, sp: 50 },
        weightkg: 18.6,
    },
    Voltorb: {
        types: ['Electric'],
        bs: { hp: 40, at: 30, df: 50, sl: 55, sp: 100 },
        weightkg: 10.4,
        nfe: true,
    },
    Vulpix: {
        types: ['Fire'],
        bs: { hp: 38, at: 41, df: 40, sl: 65, sp: 65 },
        weightkg: 9.9,
        nfe: true,
    },
    Wartortle: {
        types: ['Water'],
        bs: { hp: 59, at: 63, df: 80, sl: 65, sp: 58 },
        weightkg: 22.5,
        nfe: true,
    },
    Weedle: {
        types: ['Bug', 'Poison'],
        bs: { hp: 40, at: 35, df: 30, sl: 20, sp: 50 },
        weightkg: 3.2,
        nfe: true,
    },
    Weepinbell: {
        types: ['Grass', 'Poison'],
        bs: { hp: 65, at: 90, df: 50, sl: 85, sp: 55 },
        weightkg: 6.4,
        nfe: true,
    },
    Weezing: {
        types: ['Poison'],
        bs: { hp: 65, at: 90, df: 120, sl: 85, sp: 60 },
        weightkg: 9.5,
    },
    Wigglytuff: {
        types: ['Normal'],
        bs: { hp: 140, at: 70, df: 45, sl: 50, sp: 45 },
        weightkg: 12,
    },
    Zapdos: {
        types: ['Electric', 'Flying'],
        bs: { hp: 90, at: 90, df: 85, sl: 125, sp: 100 },
        weightkg: 52.6,
    },
    Zubat: {
        types: ['Poison', 'Flying'],
        bs: { hp: 40, at: 45, df: 35, sl: 40, sp: 55 },
        weightkg: 7.5,
        nfe: true,
    },
};
const GSC_PATCH = {
    Abra: { bs: { sa: 105, sd: 55 } },
    Aerodactyl: { bs: { sa: 60, sd: 75 } },
    Alakazam: { bs: { sa: 135, sd: 85 } },
    Arbok: { bs: { sa: 65, sd: 79 } },
    Arcanine: { bs: { sa: 100, sd: 80 } },
    Articuno: { bs: { sa: 95, sd: 125 }, gender: 'N' },
    Beedrill: { bs: { sa: 45, sd: 80 } },
    Bellsprout: { bs: { sa: 70, sd: 30 } },
    Blastoise: { bs: { sa: 85, sd: 105 } },
    Bulbasaur: { bs: { sa: 65, sd: 65 } },
    Butterfree: { bs: { sa: 80, sd: 80 } },
    Caterpie: { bs: { sa: 20, sd: 20 } },
    Chansey: { bs: { sa: 35, sd: 105 }, gender: 'F', nfe: true },
    Charizard: { bs: { sa: 109, sd: 85 } },
    Charmander: { bs: { sa: 60, sd: 50 } },
    Charmeleon: { bs: { sa: 80, sd: 65 } },
    Clefable: { bs: { sa: 85, sd: 90 } },
    Clefairy: { bs: { sa: 60, sd: 65 } },
    Cloyster: { bs: { sa: 85, sd: 45 } },
    Cubone: { bs: { sa: 40, sd: 50 } },
    Dewgong: { bs: { sa: 70, sd: 95 } },
    Diglett: { bs: { sa: 35, sd: 45 } },
    Ditto: { bs: { sa: 48, sd: 48 }, gender: 'N' },
    Dodrio: { bs: { sa: 60, sd: 60 } },
    Doduo: { bs: { sa: 35, sd: 35 } },
    Dragonair: { bs: { sa: 70, sd: 70 } },
    Dragonite: { bs: { sa: 100, sd: 100 } },
    Dratini: { bs: { sa: 50, sd: 50 } },
    Drowzee: { bs: { sa: 43, sd: 90 } },
    Dugtrio: { bs: { sa: 50, sd: 70 } },
    Eevee: { bs: { sa: 45, sd: 65 } },
    Ekans: { bs: { sa: 40, sd: 54 } },
    Electabuzz: { bs: { sa: 95, sd: 85 } },
    Electrode: { bs: { sa: 80, sd: 80 }, gender: 'N' },
    Exeggcute: { bs: { sa: 60, sd: 45 } },
    Exeggutor: { bs: { sa: 125, sd: 65 } },
    'Farfetch\u2019d': { bs: { sa: 58, sd: 62 } },
    Fearow: { bs: { sa: 61, sd: 61 } },
    Flareon: { bs: { sa: 95, sd: 110 } },
    Gastly: { bs: { sa: 100, sd: 35 } },
    Gengar: { bs: { sa: 130, sd: 75 } },
    Geodude: { bs: { sa: 30, sd: 30 } },
    Gloom: { bs: { sa: 85, sd: 75 } },
    Golbat: { bs: { sa: 65, sd: 75 }, nfe: true },
    Goldeen: { bs: { sa: 35, sd: 50 } },
    Golduck: { bs: { sa: 95, sd: 80 } },
    Golem: { bs: { sa: 55, sd: 65 } },
    Graveler: { bs: { sa: 45, sd: 45 } },
    Grimer: { bs: { sa: 40, sd: 50 } },
    Growlithe: { bs: { sa: 70, sd: 50 } },
    Gyarados: { bs: { sa: 60, sd: 100 } },
    Haunter: { bs: { sa: 115, sd: 55 } },
    Hitmonchan: { bs: { sa: 35, sd: 110 }, gender: 'M' },
    Hitmonlee: { bs: { sa: 35, sd: 110 }, gender: 'M' },
    Horsea: { bs: { sa: 70, sd: 25 } },
    Hypno: { bs: { sa: 73, sd: 115 } },
    Ivysaur: { bs: { sa: 80, sd: 80 } },
    Jigglypuff: { bs: { sa: 45, sd: 25 } },
    Jolteon: { bs: { sa: 110, sd: 95 } },
    Jynx: { bs: { sa: 115, sd: 95 }, gender: 'F' },
    Kabuto: { bs: { sa: 55, sd: 45 } },
    Kabutops: { bs: { sa: 65, sd: 70 } },
    Kadabra: { bs: { sa: 120, sd: 70 } },
    Kakuna: { bs: { sa: 25, sd: 25 } },
    Kangaskhan: { bs: { sa: 40, sd: 80 }, gender: 'F' },
    Kingler: { bs: { sa: 50, sd: 50 } },
    Koffing: { bs: { sa: 60, sd: 45 } },
    Krabby: { bs: { sa: 25, sd: 25 } },
    Lapras: { bs: { sa: 85, sd: 95 } },
    Lickitung: { bs: { sa: 60, sd: 75 } },
    Machamp: { bs: { sa: 65, sd: 85 } },
    Machoke: { bs: { sa: 50, sd: 60 } },
    Machop: { bs: { sa: 35, sd: 35 } },
    Magikarp: { bs: { sa: 15, sd: 20 } },
    Magmar: { bs: { sa: 100, sd: 85 } },
    Magnemite: { types: ['Electric', 'Steel'], bs: { sa: 95, sd: 55 }, gender: 'N' },
    Magneton: { types: ['Electric', 'Steel'], bs: { sa: 120, sd: 70 }, gender: 'N' },
    Mankey: { bs: { sa: 35, sd: 45 } },
    Marowak: { bs: { sa: 50, sd: 80 } },
    Meowth: { bs: { sa: 40, sd: 40 } },
    Metapod: { bs: { sa: 25, sd: 25 } },
    Mew: { bs: { sa: 100, sd: 100 }, gender: 'N' },
    Mewtwo: { bs: { sa: 154, sd: 90 }, gender: 'N' },
    Moltres: { bs: { sa: 125, sd: 85 }, gender: 'N' },
    'Mr. Mime': { bs: { sa: 100, sd: 120 } },
    Muk: { bs: { sa: 65, sd: 100 } },
    Nidoking: { bs: { sa: 85, sd: 75 }, gender: 'M' },
    Nidoqueen: { bs: { sa: 75, sd: 85 }, gender: 'F' },
    'Nidoran-F': { bs: { sa: 40, sd: 40 }, gender: 'F' },
    'Nidoran-M': { bs: { sa: 40, sd: 40 }, gender: 'M' },
    Nidorina: { bs: { sa: 55, sd: 55 }, gender: 'F' },
    Nidorino: { bs: { sa: 55, sd: 55 }, gender: 'M' },
    Ninetales: { bs: { sa: 81, sd: 100 } },
    Oddish: { bs: { sa: 75, sd: 65 } },
    Omanyte: { bs: { sa: 90, sd: 55 } },
    Omastar: { bs: { sa: 115, sd: 70 } },
    Onix: { bs: { sa: 30, sd: 45 }, nfe: true },
    Paras: { bs: { sa: 45, sd: 55 } },
    Parasect: { bs: { sa: 60, sd: 80 } },
    Persian: { bs: { sa: 65, sd: 65 } },
    Pidgeot: { bs: { sa: 70, sd: 70 } },
    Pidgeotto: { bs: { sa: 50, sd: 50 } },
    Pidgey: { bs: { sa: 35, sd: 35 } },
    Pikachu: { bs: { sa: 50, sd: 40 } },
    Pinsir: { bs: { sa: 55, sd: 70 } },
    Poliwag: { bs: { sa: 40, sd: 40 } },
    Poliwhirl: { bs: { sa: 50, sd: 50 } },
    Poliwrath: { bs: { sa: 70, sd: 90 } },
    Ponyta: { bs: { sa: 65, sd: 65 } },
    Porygon: { bs: { sa: 85, sd: 75 }, gender: 'N', nfe: true },
    Primeape: { bs: { sa: 60, sd: 70 } },
    Psyduck: { bs: { sa: 65, sd: 50 } },
    Raichu: { bs: { sa: 90, sd: 80 } },
    Rapidash: { bs: { sa: 80, sd: 80 } },
    Raticate: { bs: { sa: 50, sd: 70 } },
    Rattata: { bs: { sa: 25, sd: 35 } },
    Rhydon: { bs: { sa: 45, sd: 45 } },
    Rhyhorn: { bs: { sa: 30, sd: 30 } },
    Sandshrew: { bs: { sa: 20, sd: 30 } },
    Sandslash: { bs: { sa: 45, sd: 55 } },
    Scyther: { bs: { sa: 55, sd: 80 }, nfe: true },
    Seadra: { bs: { sa: 95, sd: 45 }, nfe: true },
    Seaking: { bs: { sa: 65, sd: 80 } },
    Seel: { bs: { sa: 45, sd: 70 } },
    Shellder: { bs: { sa: 45, sd: 25 } },
    Slowbro: { bs: { sa: 100, sd: 80 } },
    Slowpoke: { bs: { sa: 40, sd: 40 } },
    Snorlax: { bs: { sa: 65, sd: 110 } },
    Spearow: { bs: { sa: 31, sd: 31 } },
    Squirtle: { bs: { sa: 50, sd: 64 } },
    Starmie: { bs: { sa: 100, sd: 85 }, gender: 'N' },
    Staryu: { bs: { sa: 70, sd: 55 }, gender: 'N' },
    Tangela: { bs: { sa: 100, sd: 40 } },
    Tauros: { bs: { sa: 40, sd: 70 }, gender: 'M' },
    Tentacool: { bs: { sa: 50, sd: 100 } },
    Tentacruel: { bs: { sa: 80, sd: 120 } },
    Vaporeon: { bs: { sa: 110, sd: 95 } },
    Venomoth: { bs: { sa: 90, sd: 75 } },
    Venonat: { bs: { sa: 40, sd: 55 } },
    Venusaur: { bs: { sa: 100, sd: 100 } },
    Victreebel: { bs: { sa: 100, sd: 60 } },
    Vileplume: { bs: { sa: 100, sd: 90 } },
    Voltorb: { bs: { sa: 55, sd: 55 }, gender: 'N' },
    Vulpix: { bs: { sa: 50, sd: 65 } },
    Wartortle: { bs: { sa: 65, sd: 80 } },
    Weedle: { bs: { sa: 20, sd: 20 } },
    Weepinbell: { bs: { sa: 85, sd: 45 } },
    Weezing: { bs: { sa: 85, sd: 70 } },
    Wigglytuff: { bs: { sa: 75, sd: 50 } },
    Zapdos: { bs: { sa: 125, sd: 90 }, gender: 'N' },
    Zubat: { bs: { sa: 30, sd: 40 } },
    Aipom: {
        types: ['Normal'],
        bs: { hp: 55, at: 70, df: 55, sa: 40, sd: 55, sp: 85 },
        weightkg: 11.5,
    },
    Ampharos: {
        types: ['Electric'],
        bs: { hp: 90, at: 75, df: 75, sa: 115, sd: 90, sp: 55 },
        weightkg: 61.5,
    },
    Ariados: {
        types: ['Bug', 'Poison'],
        bs: { hp: 70, at: 90, df: 70, sa: 60, sd: 60, sp: 40 },
        weightkg: 33.5,
    },
    Azumarill: {
        types: ['Water'],
        bs: { hp: 100, at: 50, df: 80, sa: 50, sd: 80, sp: 50 },
        weightkg: 28.5,
    },
    Bayleef: {
        types: ['Grass'],
        bs: { hp: 60, at: 62, df: 80, sa: 63, sd: 80, sp: 60 },
        weightkg: 15.8,
        nfe: true,
    },
    Bellossom: {
        types: ['Grass'],
        bs: { hp: 75, at: 80, df: 85, sa: 90, sd: 100, sp: 50 },
        weightkg: 5.8,
    },
    Blissey: {
        types: ['Normal'],
        bs: { hp: 255, at: 10, df: 10, sa: 75, sd: 135, sp: 55 },
        weightkg: 46.8,
        gender: 'F',
    },
    Celebi: {
        types: ['Psychic', 'Grass'],
        bs: { hp: 100, at: 100, df: 100, sa: 100, sd: 100, sp: 100 },
        weightkg: 5,
        gender: 'N',
    },
    Chikorita: {
        types: ['Grass'],
        bs: { hp: 45, at: 49, df: 65, sa: 49, sd: 65, sp: 45 },
        weightkg: 6.4,
        nfe: true,
    },
    Chinchou: {
        types: ['Water', 'Electric'],
        bs: { hp: 75, at: 38, df: 38, sa: 56, sd: 56, sp: 67 },
        weightkg: 12,
        nfe: true,
    },
    Cleffa: {
        types: ['Normal'],
        bs: { hp: 50, at: 25, df: 28, sa: 45, sd: 55, sp: 15 },
        weightkg: 3,
        nfe: true,
    },
    Corsola: {
        types: ['Water', 'Rock'],
        bs: { hp: 55, at: 55, df: 85, sa: 65, sd: 85, sp: 35 },
        weightkg: 5,
    },
    Crobat: {
        types: ['Poison', 'Flying'],
        bs: { hp: 85, at: 90, df: 80, sa: 70, sd: 80, sp: 130 },
        weightkg: 75,
    },
    Croconaw: {
        types: ['Water'],
        bs: { hp: 65, at: 80, df: 80, sa: 59, sd: 63, sp: 58 },
        weightkg: 25,
        nfe: true,
    },
    Cyndaquil: {
        types: ['Fire'],
        bs: { hp: 39, at: 52, df: 43, sa: 60, sd: 50, sp: 65 },
        weightkg: 7.9,
        nfe: true,
    },
    Delibird: {
        types: ['Ice', 'Flying'],
        bs: { hp: 45, at: 55, df: 45, sa: 65, sd: 45, sp: 75 },
        weightkg: 16,
    },
    Donphan: {
        types: ['Ground'],
        bs: { hp: 90, at: 120, df: 120, sa: 60, sd: 60, sp: 50 },
        weightkg: 120,
    },
    Dunsparce: {
        types: ['Normal'],
        bs: { hp: 100, at: 70, df: 70, sa: 65, sd: 65, sp: 45 },
        weightkg: 14,
    },
    Elekid: {
        types: ['Electric'],
        bs: { hp: 45, at: 63, df: 37, sa: 65, sd: 55, sp: 95 },
        weightkg: 23.5,
        nfe: true,
    },
    Entei: {
        types: ['Fire'],
        bs: { hp: 115, at: 115, df: 85, sa: 90, sd: 75, sp: 100 },
        weightkg: 198,
        gender: 'N',
    },
    Espeon: {
        types: ['Psychic'],
        bs: { hp: 65, at: 65, df: 60, sa: 130, sd: 95, sp: 110 },
        weightkg: 26.5,
    },
    Feraligatr: {
        types: ['Water'],
        bs: { hp: 85, at: 105, df: 100, sa: 79, sd: 83, sp: 78 },
        weightkg: 88.8,
    },
    Flaaffy: {
        types: ['Electric'],
        bs: { hp: 70, at: 55, df: 55, sa: 80, sd: 60, sp: 45 },
        weightkg: 13.3,
        nfe: true,
    },
    Forretress: {
        types: ['Bug', 'Steel'],
        bs: { hp: 75, at: 90, df: 140, sa: 60, sd: 60, sp: 40 },
        weightkg: 125.8,
    },
    Furret: {
        types: ['Normal'],
        bs: { hp: 85, at: 76, df: 64, sa: 45, sd: 55, sp: 90 },
        weightkg: 32.5,
    },
    Girafarig: {
        types: ['Normal', 'Psychic'],
        bs: { hp: 70, at: 80, df: 65, sa: 90, sd: 65, sp: 85 },
        weightkg: 41.5,
    },
    Gligar: {
        types: ['Ground', 'Flying'],
        bs: { hp: 65, at: 75, df: 105, sa: 35, sd: 65, sp: 85 },
        weightkg: 64.8,
    },
    Granbull: {
        types: ['Normal'],
        bs: { hp: 90, at: 120, df: 75, sa: 60, sd: 60, sp: 45 },
        weightkg: 48.7,
    },
    Heracross: {
        types: ['Bug', 'Fighting'],
        bs: { hp: 80, at: 125, df: 75, sa: 40, sd: 95, sp: 85 },
        weightkg: 54,
    },
    Hitmontop: {
        types: ['Fighting'],
        bs: { hp: 50, at: 95, df: 95, sa: 35, sd: 110, sp: 70 },
        weightkg: 48,
        gender: 'M',
    },
    'Ho-Oh': {
        types: ['Fire', 'Flying'],
        bs: { hp: 106, at: 130, df: 90, sa: 110, sd: 154, sp: 90 },
        weightkg: 199,
        gender: 'N',
    },
    Hoothoot: {
        types: ['Normal', 'Flying'],
        bs: { hp: 60, at: 30, df: 30, sa: 36, sd: 56, sp: 50 },
        weightkg: 21.2,
        nfe: true,
    },
    Hoppip: {
        types: ['Grass', 'Flying'],
        bs: { hp: 35, at: 35, df: 40, sa: 35, sd: 55, sp: 50 },
        weightkg: 0.5,
        nfe: true,
    },
    Houndoom: {
        types: ['Dark', 'Fire'],
        bs: { hp: 75, at: 90, df: 50, sa: 110, sd: 80, sp: 95 },
        weightkg: 35,
    },
    Houndour: {
        types: ['Dark', 'Fire'],
        bs: { hp: 45, at: 60, df: 30, sa: 80, sd: 50, sp: 65 },
        weightkg: 10.8,
        nfe: true,
    },
    Igglybuff: {
        types: ['Normal'],
        bs: { hp: 90, at: 30, df: 15, sa: 40, sd: 20, sp: 15 },
        weightkg: 1,
        nfe: true,
    },
    Jumpluff: {
        types: ['Grass', 'Flying'],
        bs: { hp: 75, at: 55, df: 70, sa: 55, sd: 85, sp: 110 },
        weightkg: 3,
    },
    Kingdra: {
        types: ['Water', 'Dragon'],
        bs: { hp: 75, at: 95, df: 95, sa: 95, sd: 95, sp: 85 },
        weightkg: 152,
    },
    Lanturn: {
        types: ['Water', 'Electric'],
        bs: { hp: 125, at: 58, df: 58, sa: 76, sd: 76, sp: 67 },
        weightkg: 22.5,
    },
    Larvitar: {
        types: ['Rock', 'Ground'],
        bs: { hp: 50, at: 64, df: 50, sa: 45, sd: 50, sp: 41 },
        weightkg: 72,
        nfe: true,
    },
    Ledian: {
        types: ['Bug', 'Flying'],
        bs: { hp: 55, at: 35, df: 50, sa: 55, sd: 110, sp: 85 },
        weightkg: 35.6,
    },
    Ledyba: {
        types: ['Bug', 'Flying'],
        bs: { hp: 40, at: 20, df: 30, sa: 40, sd: 80, sp: 55 },
        weightkg: 10.8,
        nfe: true,
    },
    Lugia: {
        types: ['Psychic', 'Flying'],
        bs: { hp: 106, at: 90, df: 130, sa: 90, sd: 154, sp: 110 },
        weightkg: 216,
        gender: 'N',
    },
    Magby: {
        types: ['Fire'],
        bs: { hp: 45, at: 75, df: 37, sa: 70, sd: 55, sp: 83 },
        weightkg: 21.4,
        nfe: true,
    },
    Magcargo: {
        types: ['Fire', 'Rock'],
        bs: { hp: 50, at: 50, df: 120, sa: 80, sd: 80, sp: 30 },
        weightkg: 55,
    },
    Mantine: {
        types: ['Water', 'Flying'],
        bs: { hp: 65, at: 40, df: 70, sa: 80, sd: 140, sp: 70 },
        weightkg: 220,
    },
    Mareep: {
        types: ['Electric'],
        bs: { hp: 55, at: 40, df: 40, sa: 65, sd: 45, sp: 35 },
        weightkg: 7.8,
        nfe: true,
    },
    Marill: {
        types: ['Water'],
        bs: { hp: 70, at: 20, df: 50, sa: 20, sd: 50, sp: 40 },
        weightkg: 8.5,
        nfe: true,
    },
    Meganium: {
        types: ['Grass'],
        bs: { hp: 80, at: 82, df: 100, sa: 83, sd: 100, sp: 80 },
        weightkg: 100.5,
    },
    Miltank: {
        types: ['Normal'],
        bs: { hp: 95, at: 80, df: 105, sa: 40, sd: 70, sp: 100 },
        weightkg: 75.5,
        gender: 'F',
    },
    Misdreavus: {
        types: ['Ghost'],
        bs: { hp: 60, at: 60, df: 60, sa: 85, sd: 85, sp: 85 },
        weightkg: 1,
    },
    Murkrow: {
        types: ['Dark', 'Flying'],
        bs: { hp: 60, at: 85, df: 42, sa: 85, sd: 42, sp: 91 },
        weightkg: 2.1,
    },
    Natu: {
        types: ['Psychic', 'Flying'],
        bs: { hp: 40, at: 50, df: 45, sa: 70, sd: 45, sp: 70 },
        weightkg: 2,
        nfe: true,
    },
    Noctowl: {
        types: ['Normal', 'Flying'],
        bs: { hp: 100, at: 50, df: 50, sa: 76, sd: 96, sp: 70 },
        weightkg: 40.8,
    },
    Octillery: {
        types: ['Water'],
        bs: { hp: 75, at: 105, df: 75, sa: 105, sd: 75, sp: 45 },
        weightkg: 28.5,
    },
    Phanpy: {
        types: ['Ground'],
        bs: { hp: 90, at: 60, df: 60, sa: 40, sd: 40, sp: 40 },
        weightkg: 33.5,
        nfe: true,
    },
    Pichu: {
        types: ['Electric'],
        bs: { hp: 20, at: 40, df: 15, sa: 35, sd: 35, sp: 60 },
        weightkg: 2,
        nfe: true,
    },
    Piloswine: {
        types: ['Ice', 'Ground'],
        bs: { hp: 100, at: 100, df: 80, sa: 60, sd: 60, sp: 50 },
        weightkg: 55.8,
    },
    Pineco: {
        types: ['Bug'],
        bs: { hp: 50, at: 65, df: 90, sa: 35, sd: 35, sp: 15 },
        weightkg: 7.2,
        nfe: true,
    },
    Politoed: {
        types: ['Water'],
        bs: { hp: 90, at: 75, df: 75, sa: 90, sd: 100, sp: 70 },
        weightkg: 33.9,
    },
    Porygon2: {
        types: ['Normal'],
        bs: { hp: 85, at: 80, df: 90, sa: 105, sd: 95, sp: 60 },
        weightkg: 32.5,
        gender: 'N',
    },
    Pupitar: {
        types: ['Rock', 'Ground'],
        bs: { hp: 70, at: 84, df: 70, sa: 65, sd: 70, sp: 51 },
        weightkg: 152,
        nfe: true,
    },
    Quagsire: {
        types: ['Water', 'Ground'],
        bs: { hp: 95, at: 85, df: 85, sa: 65, sd: 65, sp: 35 },
        weightkg: 75,
    },
    Quilava: {
        types: ['Fire'],
        bs: { hp: 58, at: 64, df: 58, sa: 80, sd: 65, sp: 80 },
        weightkg: 19,
        nfe: true,
    },
    Qwilfish: {
        types: ['Water', 'Poison'],
        bs: { hp: 65, at: 95, df: 75, sa: 55, sd: 55, sp: 85 },
        weightkg: 3.9,
    },
    Raikou: {
        types: ['Electric'],
        bs: { hp: 90, at: 85, df: 75, sa: 115, sd: 100, sp: 115 },
        weightkg: 178,
        gender: 'N',
    },
    Remoraid: {
        types: ['Water'],
        bs: { hp: 35, at: 65, df: 35, sa: 65, sd: 35, sp: 65 },
        weightkg: 12,
        nfe: true,
    },
    Scizor: {
        types: ['Bug', 'Steel'],
        bs: { hp: 70, at: 130, df: 100, sa: 55, sd: 80, sp: 65 },
        weightkg: 118,
    },
    Sentret: {
        types: ['Normal'],
        bs: { hp: 35, at: 46, df: 34, sa: 35, sd: 45, sp: 20 },
        weightkg: 6,
        nfe: true,
    },
    Shuckle: {
        types: ['Bug', 'Rock'],
        bs: { hp: 20, at: 10, df: 230, sa: 10, sd: 230, sp: 5 },
        weightkg: 20.5,
    },
    Skarmory: {
        types: ['Steel', 'Flying'],
        bs: { hp: 65, at: 80, df: 140, sa: 40, sd: 70, sp: 70 },
        weightkg: 50.5,
    },
    Skiploom: {
        types: ['Grass', 'Flying'],
        bs: { hp: 55, at: 45, df: 50, sa: 45, sd: 65, sp: 80 },
        weightkg: 1,
        nfe: true,
    },
    Slowking: {
        types: ['Water', 'Psychic'],
        bs: { hp: 95, at: 75, df: 80, sa: 100, sd: 110, sp: 30 },
        weightkg: 79.5,
    },
    Slugma: {
        types: ['Fire'],
        bs: { hp: 40, at: 40, df: 40, sa: 70, sd: 40, sp: 20 },
        weightkg: 35,
        nfe: true,
    },
    Smeargle: {
        types: ['Normal'],
        bs: { hp: 55, at: 20, df: 35, sa: 20, sd: 45, sp: 75 },
        weightkg: 58,
    },
    Smoochum: {
        types: ['Ice', 'Psychic'],
        bs: { hp: 45, at: 30, df: 15, sa: 85, sd: 65, sp: 65 },
        weightkg: 6,
        gender: 'F',
        nfe: true,
    },
    Sneasel: {
        types: ['Dark', 'Ice'],
        bs: { hp: 55, at: 95, df: 55, sa: 35, sd: 75, sp: 115 },
        weightkg: 28,
    },
    Snubbull: {
        types: ['Normal'],
        bs: { hp: 60, at: 80, df: 50, sa: 40, sd: 40, sp: 30 },
        weightkg: 7.8,
        nfe: true,
    },
    Spinarak: {
        types: ['Bug', 'Poison'],
        bs: { hp: 40, at: 60, df: 40, sa: 40, sd: 40, sp: 30 },
        weightkg: 8.5,
        nfe: true,
    },
    Stantler: {
        types: ['Normal'],
        bs: { hp: 73, at: 95, df: 62, sa: 85, sd: 65, sp: 85 },
        weightkg: 71.2,
    },
    Steelix: {
        types: ['Steel', 'Ground'],
        bs: { hp: 75, at: 85, df: 200, sa: 55, sd: 65, sp: 30 },
        weightkg: 400,
    },
    Sudowoodo: {
        types: ['Rock'],
        bs: { hp: 70, at: 100, df: 115, sa: 30, sd: 65, sp: 30 },
        weightkg: 38,
    },
    Suicune: {
        types: ['Water'],
        bs: { hp: 100, at: 75, df: 115, sa: 90, sd: 115, sp: 85 },
        weightkg: 187,
        gender: 'N',
    },
    Sunflora: {
        types: ['Grass'],
        bs: { hp: 75, at: 75, df: 55, sa: 105, sd: 85, sp: 30 },
        weightkg: 8.5,
    },
    Sunkern: {
        types: ['Grass'],
        bs: { hp: 30, at: 30, df: 30, sa: 30, sd: 30, sp: 30 },
        weightkg: 1.8,
        nfe: true,
    },
    Swinub: {
        types: ['Ice', 'Ground'],
        bs: { hp: 50, at: 50, df: 40, sa: 30, sd: 30, sp: 50 },
        weightkg: 6.5,
        nfe: true,
    },
    Teddiursa: {
        types: ['Normal'],
        bs: { hp: 60, at: 80, df: 50, sa: 50, sd: 50, sp: 40 },
        weightkg: 8.8,
        nfe: true,
    },
    Togepi: {
        types: ['Normal'],
        bs: { hp: 35, at: 20, df: 65, sa: 40, sd: 65, sp: 20 },
        weightkg: 1.5,
        nfe: true,
    },
    Togetic: {
        types: ['Normal', 'Flying'],
        bs: { hp: 55, at: 40, df: 85, sa: 80, sd: 105, sp: 40 },
        weightkg: 3.2,
    },
    Totodile: {
        types: ['Water'],
        bs: { hp: 50, at: 65, df: 64, sa: 44, sd: 48, sp: 43 },
        weightkg: 9.5,
        nfe: true,
    },
    Typhlosion: {
        types: ['Fire'],
        bs: { hp: 78, at: 84, df: 78, sa: 109, sd: 85, sp: 100 },
        weightkg: 79.5,
    },
    Tyranitar: {
        types: ['Rock', 'Dark'],
        bs: { hp: 100, at: 134, df: 110, sa: 95, sd: 100, sp: 61 },
        weightkg: 202,
    },
    Tyrogue: {
        types: ['Fighting'],
        bs: { hp: 35, at: 35, df: 35, sa: 35, sd: 35, sp: 35 },
        weightkg: 21,
        gender: 'M',
        nfe: true,
    },
    Umbreon: {
        types: ['Dark'],
        bs: { hp: 95, at: 65, df: 110, sa: 60, sd: 130, sp: 65 },
        weightkg: 27,
    },
    Unown: {
        types: ['Psychic'],
        bs: { hp: 48, at: 72, df: 48, sa: 72, sd: 48, sp: 48 },
        weightkg: 5,
        gender: 'N',
    },
    Ursaring: {
        types: ['Normal'],
        bs: { hp: 90, at: 130, df: 75, sa: 75, sd: 75, sp: 55 },
        weightkg: 125.8,
    },
    Wobbuffet: {
        types: ['Psychic'],
        bs: { hp: 190, at: 33, df: 58, sa: 33, sd: 58, sp: 33 },
        weightkg: 28.5,
    },
    Wooper: {
        types: ['Water', 'Ground'],
        bs: { hp: 55, at: 45, df: 45, sa: 25, sd: 25, sp: 15 },
        weightkg: 8.5,
        nfe: true,
    },
    Xatu: {
        types: ['Psychic', 'Flying'],
        bs: { hp: 65, at: 75, df: 70, sa: 95, sd: 70, sp: 95 },
        weightkg: 15,
    },
    Yanma: {
        types: ['Bug', 'Flying'],
        bs: { hp: 65, at: 65, df: 45, sa: 75, sd: 45, sp: 95 },
        weightkg: 38,
    },
};
const GSC = (0, util_1.extend)(true, {}, RBY, GSC_PATCH);
const ADV_PATCH = {
    Abra: { abilities: { 0: 'Synchronize' } },
    Aerodactyl: { abilities: { 0: 'Rock Head' } },
    Alakazam: { abilities: { 0: 'Synchronize' } },
    Arbok: { abilities: { 0: 'Intimidate' } },
    Arcanine: { abilities: { 0: 'Intimidate' } },
    Articuno: { abilities: { 0: 'Pressure' } },
    Beedrill: { abilities: { 0: 'Swarm' } },
    Bellsprout: { abilities: { 0: 'Chlorophyll' } },
    Blastoise: { abilities: { 0: 'Torrent' } },
    Bulbasaur: { abilities: { 0: 'Overgrow' } },
    Butterfree: { abilities: { 0: 'Compound Eyes' } },
    Caterpie: { abilities: { 0: 'Shield Dust' } },
    Chansey: { abilities: { 0: 'Natural Cure' } },
    Charizard: { abilities: { 0: 'Blaze' } },
    Charmander: { abilities: { 0: 'Blaze' } },
    Charmeleon: { abilities: { 0: 'Blaze' } },
    Clefable: { abilities: { 0: 'Cute Charm' } },
    Clefairy: { abilities: { 0: 'Cute Charm' } },
    Cloyster: { abilities: { 0: 'Shell Armor' } },
    Cubone: { abilities: { 0: 'Rock Head' } },
    Dewgong: { abilities: { 0: 'Thick Fat' } },
    Diglett: { abilities: { 0: 'Sand Veil' } },
    Ditto: { abilities: { 0: 'Limber' } },
    Dodrio: { abilities: { 0: 'Run Away' } },
    Doduo: { abilities: { 0: 'Run Away' } },
    Dragonair: { abilities: { 0: 'Shed Skin' } },
    Dragonite: { abilities: { 0: 'Inner Focus' } },
    Dratini: { abilities: { 0: 'Shed Skin' } },
    Drowzee: { abilities: { 0: 'Insomnia' } },
    Dugtrio: { abilities: { 0: 'Sand Veil' } },
    Eevee: { abilities: { 0: 'Run Away' } },
    Ekans: { abilities: { 0: 'Intimidate' } },
    Electabuzz: { abilities: { 0: 'Static' } },
    Electrode: { abilities: { 0: 'Soundproof' } },
    Exeggcute: { abilities: { 0: 'Chlorophyll' } },
    Exeggutor: { abilities: { 0: 'Chlorophyll' } },
    'Farfetch\u2019d': { abilities: { 0: 'Keen Eye' } },
    Fearow: { abilities: { 0: 'Keen Eye' } },
    Flareon: { abilities: { 0: 'Flash Fire' } },
    Gastly: { abilities: { 0: 'Levitate' } },
    Gengar: { abilities: { 0: 'Levitate' } },
    Geodude: { abilities: { 0: 'Rock Head' } },
    Gloom: { abilities: { 0: 'Chlorophyll' } },
    Golbat: { abilities: { 0: 'Inner Focus' } },
    Goldeen: { abilities: { 0: 'Swift Swim' } },
    Golduck: { abilities: { 0: 'Damp' } },
    Golem: { abilities: { 0: 'Rock Head' } },
    Graveler: { abilities: { 0: 'Rock Head' } },
    Grimer: { abilities: { 0: 'Stench' } },
    Growlithe: { abilities: { 0: 'Intimidate' } },
    Gyarados: { abilities: { 0: 'Intimidate' } },
    Haunter: { abilities: { 0: 'Levitate' } },
    Hitmonchan: { abilities: { 0: 'Keen Eye' } },
    Hitmonlee: { abilities: { 0: 'Limber' } },
    Horsea: { abilities: { 0: 'Swift Swim' } },
    Hypno: { abilities: { 0: 'Insomnia' } },
    Ivysaur: { abilities: { 0: 'Overgrow' } },
    Jigglypuff: { abilities: { 0: 'Cute Charm' } },
    Jolteon: { abilities: { 0: 'Volt Absorb' } },
    Jynx: { abilities: { 0: 'Oblivious' } },
    Kabuto: { abilities: { 0: 'Swift Swim' } },
    Kabutops: { abilities: { 0: 'Swift Swim' } },
    Kadabra: { abilities: { 0: 'Synchronize' } },
    Kakuna: { abilities: { 0: 'Shed Skin' } },
    Kangaskhan: { abilities: { 0: 'Early Bird' } },
    Kingler: { abilities: { 0: 'Hyper Cutter' } },
    Koffing: { abilities: { 0: 'Levitate' } },
    Krabby: { abilities: { 0: 'Hyper Cutter' } },
    Lapras: { abilities: { 0: 'Water Absorb' } },
    Lickitung: { abilities: { 0: 'Own Tempo' } },
    Machamp: { abilities: { 0: 'Guts' } },
    Machoke: { abilities: { 0: 'Guts' } },
    Machop: { abilities: { 0: 'Guts' } },
    Magikarp: { abilities: { 0: 'Swift Swim' } },
    Magmar: { abilities: { 0: 'Flame Body' } },
    Magnemite: { abilities: { 0: 'Magnet Pull' } },
    Magneton: { abilities: { 0: 'Magnet Pull' } },
    Mankey: { abilities: { 0: 'Vital Spirit' } },
    Marowak: { abilities: { 0: 'Rock Head' } },
    Meowth: { abilities: { 0: 'Pickup' } },
    Metapod: { abilities: { 0: 'Shed Skin' } },
    Mew: { abilities: { 0: 'Synchronize' } },
    Mewtwo: { abilities: { 0: 'Pressure' } },
    Moltres: { abilities: { 0: 'Pressure' } },
    'Mr. Mime': { abilities: { 0: 'Soundproof' } },
    Muk: { abilities: { 0: 'Stench' } },
    Nidoking: { abilities: { 0: 'Poison Point' } },
    Nidoqueen: { abilities: { 0: 'Poison Point' } },
    'Nidoran-F': { abilities: { 0: 'Poison Point' } },
    'Nidoran-M': { abilities: { 0: 'Poison Point' } },
    Nidorina: { abilities: { 0: 'Poison Point' } },
    Nidorino: { abilities: { 0: 'Poison Point' } },
    Ninetales: { abilities: { 0: 'Flash Fire' } },
    Oddish: { abilities: { 0: 'Chlorophyll' } },
    Omanyte: { abilities: { 0: 'Swift Swim' } },
    Omastar: { abilities: { 0: 'Swift Swim' } },
    Onix: { abilities: { 0: 'Rock Head' } },
    Paras: { abilities: { 0: 'Effect Spore' } },
    Parasect: { abilities: { 0: 'Effect Spore' } },
    Persian: { abilities: { 0: 'Limber' } },
    Pidgeot: { abilities: { 0: 'Keen Eye' } },
    Pidgeotto: { abilities: { 0: 'Keen Eye' } },
    Pidgey: { abilities: { 0: 'Keen Eye' } },
    Pikachu: { abilities: { 0: 'Static' } },
    Pinsir: { abilities: { 0: 'Hyper Cutter' } },
    Poliwag: { abilities: { 0: 'Water Absorb' } },
    Poliwhirl: { abilities: { 0: 'Water Absorb' } },
    Poliwrath: { abilities: { 0: 'Water Absorb' } },
    Ponyta: { abilities: { 0: 'Run Away' } },
    Porygon: { abilities: { 0: 'Trace' } },
    Primeape: { abilities: { 0: 'Vital Spirit' } },
    Psyduck: { abilities: { 0: 'Damp' } },
    Raichu: { abilities: { 0: 'Static' } },
    Rapidash: { abilities: { 0: 'Run Away' } },
    Raticate: { abilities: { 0: 'Run Away' } },
    Rattata: { abilities: { 0: 'Run Away' } },
    Rhydon: { abilities: { 0: 'Lightning Rod' } },
    Rhyhorn: { abilities: { 0: 'Lightning Rod' } },
    Sandshrew: { abilities: { 0: 'Sand Veil' } },
    Sandslash: { abilities: { 0: 'Sand Veil' } },
    Scyther: { abilities: { 0: 'Swarm' } },
    Seadra: { abilities: { 0: 'Poison Point' } },
    Seaking: { abilities: { 0: 'Swift Swim' } },
    Seel: { abilities: { 0: 'Thick Fat' } },
    Shellder: { abilities: { 0: 'Shell Armor' } },
    Slowbro: { abilities: { 0: 'Oblivious' } },
    Slowpoke: { abilities: { 0: 'Oblivious' } },
    Snorlax: { abilities: { 0: 'Immunity' } },
    Spearow: { abilities: { 0: 'Keen Eye' } },
    Squirtle: { abilities: { 0: 'Torrent' } },
    Starmie: { abilities: { 0: 'Illuminate' } },
    Staryu: { abilities: { 0: 'Illuminate' } },
    Tangela: { abilities: { 0: 'Chlorophyll' } },
    Tauros: { abilities: { 0: 'Intimidate' } },
    Tentacool: { abilities: { 0: 'Clear Body' } },
    Tentacruel: { abilities: { 0: 'Clear Body' } },
    Vaporeon: { abilities: { 0: 'Water Absorb' } },
    Venomoth: { abilities: { 0: 'Shield Dust' } },
    Venonat: { abilities: { 0: 'Compound Eyes' } },
    Venusaur: { abilities: { 0: 'Overgrow' } },
    Victreebel: { abilities: { 0: 'Chlorophyll' } },
    Vileplume: { abilities: { 0: 'Chlorophyll' } },
    Voltorb: { abilities: { 0: 'Soundproof' } },
    Vulpix: { abilities: { 0: 'Flash Fire' } },
    Wartortle: { abilities: { 0: 'Torrent' } },
    Weedle: { abilities: { 0: 'Shield Dust' } },
    Weepinbell: { abilities: { 0: 'Chlorophyll' } },
    Weezing: { abilities: { 0: 'Levitate' } },
    Wigglytuff: { abilities: { 0: 'Cute Charm' } },
    Zapdos: { abilities: { 0: 'Pressure' } },
    Zubat: { abilities: { 0: 'Inner Focus' } },
    Aipom: { abilities: { 0: 'Run Away' } },
    Ampharos: { abilities: { 0: 'Static' } },
    Ariados: { abilities: { 0: 'Swarm' } },
    Azumarill: { abilities: { 0: 'Thick Fat' } },
    Bayleef: { abilities: { 0: 'Overgrow' } },
    Bellossom: { abilities: { 0: 'Chlorophyll' } },
    Blissey: { abilities: { 0: 'Natural Cure' } },
    Celebi: { abilities: { 0: 'Natural Cure' } },
    Chikorita: { abilities: { 0: 'Overgrow' } },
    Chinchou: { abilities: { 0: 'Volt Absorb' } },
    Cleffa: { abilities: { 0: 'Cute Charm' } },
    Corsola: { abilities: { 0: 'Hustle' } },
    Crobat: { abilities: { 0: 'Inner Focus' } },
    Croconaw: { abilities: { 0: 'Torrent' } },
    Cyndaquil: { abilities: { 0: 'Blaze' } },
    Delibird: { abilities: { 0: 'Vital Spirit' } },
    Donphan: { abilities: { 0: 'Sturdy' } },
    Dunsparce: { abilities: { 0: 'Serene Grace' } },
    Elekid: { abilities: { 0: 'Static' } },
    Entei: { abilities: { 0: 'Pressure' } },
    Espeon: { abilities: { 0: 'Synchronize' } },
    Feraligatr: { abilities: { 0: 'Torrent' } },
    Flaaffy: { abilities: { 0: 'Static' } },
    Forretress: { abilities: { 0: 'Sturdy' } },
    Furret: { abilities: { 0: 'Run Away' } },
    Girafarig: { abilities: { 0: 'Inner Focus' } },
    Gligar: { abilities: { 0: 'Hyper Cutter' } },
    Granbull: { abilities: { 0: 'Intimidate' } },
    Heracross: { abilities: { 0: 'Swarm' } },
    Hitmontop: { abilities: { 0: 'Intimidate' } },
    'Ho-Oh': { abilities: { 0: 'Pressure' } },
    Hoothoot: { abilities: { 0: 'Insomnia' } },
    Hoppip: { abilities: { 0: 'Chlorophyll' } },
    Houndoom: { abilities: { 0: 'Early Bird' } },
    Houndour: { abilities: { 0: 'Early Bird' } },
    Igglybuff: { abilities: { 0: 'Cute Charm' } },
    Jumpluff: { abilities: { 0: 'Chlorophyll' } },
    Kingdra: { abilities: { 0: 'Swift Swim' } },
    Lanturn: { abilities: { 0: 'Volt Absorb' } },
    Larvitar: { abilities: { 0: 'Guts' } },
    Ledian: { abilities: { 0: 'Swarm' } },
    Ledyba: { abilities: { 0: 'Swarm' } },
    Lugia: { abilities: { 0: 'Pressure' } },
    Magby: { abilities: { 0: 'Flame Body' } },
    Magcargo: { abilities: { 0: 'Magma Armor' } },
    Mantine: { abilities: { 0: 'Swift Swim' } },
    Mareep: { abilities: { 0: 'Static' } },
    Marill: { abilities: { 0: 'Thick Fat' } },
    Meganium: { abilities: { 0: 'Overgrow' } },
    Miltank: { abilities: { 0: 'Thick Fat' } },
    Misdreavus: { abilities: { 0: 'Levitate' } },
    Murkrow: { abilities: { 0: 'Insomnia' } },
    Natu: { abilities: { 0: 'Synchronize' } },
    Noctowl: { abilities: { 0: 'Insomnia' } },
    Octillery: { abilities: { 0: 'Suction Cups' } },
    Phanpy: { abilities: { 0: 'Pickup' } },
    Pichu: { abilities: { 0: 'Static' } },
    Piloswine: { abilities: { 0: 'Oblivious' } },
    Pineco: { abilities: { 0: 'Sturdy' } },
    Politoed: { abilities: { 0: 'Water Absorb' } },
    Porygon2: { abilities: { 0: 'Trace' } },
    Pupitar: { abilities: { 0: 'Shed Skin' } },
    Quagsire: { abilities: { 0: 'Damp' } },
    Quilava: { abilities: { 0: 'Blaze' } },
    Qwilfish: { abilities: { 0: 'Poison Point' } },
    Raikou: { abilities: { 0: 'Pressure' } },
    Remoraid: { abilities: { 0: 'Hustle' } },
    Scizor: { abilities: { 0: 'Swarm' } },
    Sentret: { abilities: { 0: 'Run Away' } },
    Shuckle: { abilities: { 0: 'Sturdy' } },
    Skarmory: { abilities: { 0: 'Keen Eye' } },
    Skiploom: { abilities: { 0: 'Chlorophyll' } },
    Slowking: { abilities: { 0: 'Oblivious' } },
    Slugma: { abilities: { 0: 'Magma Armor' } },
    Smeargle: { abilities: { 0: 'Own Tempo' } },
    Smoochum: { abilities: { 0: 'Oblivious' } },
    Sneasel: { abilities: { 0: 'Inner Focus' } },
    Snubbull: { abilities: { 0: 'Intimidate' } },
    Spinarak: { abilities: { 0: 'Swarm' } },
    Stantler: { abilities: { 0: 'Intimidate' } },
    Steelix: { abilities: { 0: 'Rock Head' } },
    Sudowoodo: { abilities: { 0: 'Sturdy' } },
    Suicune: { abilities: { 0: 'Pressure' } },
    Sunflora: { abilities: { 0: 'Chlorophyll' } },
    Sunkern: { abilities: { 0: 'Chlorophyll' } },
    Swinub: { abilities: { 0: 'Oblivious' } },
    Teddiursa: { abilities: { 0: 'Pickup' } },
    Togepi: { abilities: { 0: 'Hustle' } },
    Togetic: { abilities: { 0: 'Hustle' } },
    Totodile: { abilities: { 0: 'Torrent' } },
    Typhlosion: { abilities: { 0: 'Blaze' } },
    Tyranitar: { abilities: { 0: 'Sand Stream' } },
    Tyrogue: { abilities: { 0: 'Guts' } },
    Umbreon: { abilities: { 0: 'Synchronize' } },
    Unown: { abilities: { 0: 'Levitate' } },
    Ursaring: { abilities: { 0: 'Guts' } },
    Wobbuffet: { abilities: { 0: 'Shadow Tag' } },
    Wooper: { abilities: { 0: 'Damp' } },
    Xatu: { abilities: { 0: 'Synchronize' } },
    Yanma: { abilities: { 0: 'Speed Boost' } },
    Absol: {
        types: ['Dark'],
        bs: { hp: 65, at: 130, df: 60, sa: 75, sd: 60, sp: 75 },
        weightkg: 47,
        abilities: { 0: 'Pressure' },
    },
    Aggron: {
        types: ['Steel', 'Rock'],
        bs: { hp: 70, at: 110, df: 180, sa: 60, sd: 60, sp: 50 },
        weightkg: 360,
        abilities: { 0: 'Sturdy' },
    },
    Altaria: {
        types: ['Dragon', 'Flying'],
        bs: { hp: 75, at: 70, df: 90, sa: 70, sd: 105, sp: 80 },
        weightkg: 20.6,
        abilities: { 0: 'Natural Cure' },
    },
    Anorith: {
        types: ['Rock', 'Bug'],
        bs: { hp: 45, at: 95, df: 50, sa: 40, sd: 50, sp: 75 },
        weightkg: 12.5,
        nfe: true,
        abilities: { 0: 'Battle Armor' },
    },
    Armaldo: {
        types: ['Rock', 'Bug'],
        bs: { hp: 75, at: 125, df: 100, sa: 70, sd: 80, sp: 45 },
        weightkg: 68.2,
        abilities: { 0: 'Battle Armor' },
    },
    Aron: {
        types: ['Steel', 'Rock'],
        bs: { hp: 50, at: 70, df: 100, sa: 40, sd: 40, sp: 30 },
        weightkg: 60,
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Azurill: {
        types: ['Normal'],
        bs: { hp: 50, at: 20, df: 40, sa: 20, sd: 40, sp: 20 },
        weightkg: 2,
        nfe: true,
        abilities: { 0: 'Thick Fat' },
    },
    Bagon: {
        types: ['Dragon'],
        bs: { hp: 45, at: 75, df: 60, sa: 40, sd: 30, sp: 50 },
        weightkg: 42.1,
        nfe: true,
        abilities: { 0: 'Rock Head' },
    },
    Baltoy: {
        types: ['Ground', 'Psychic'],
        bs: { hp: 40, at: 40, df: 55, sa: 40, sd: 70, sp: 55 },
        weightkg: 21.5,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Banette: {
        types: ['Ghost'],
        bs: { hp: 64, at: 115, df: 65, sa: 83, sd: 63, sp: 65 },
        weightkg: 12.5,
        abilities: { 0: 'Insomnia' },
    },
    Barboach: {
        types: ['Water', 'Ground'],
        bs: { hp: 50, at: 48, df: 43, sa: 46, sd: 41, sp: 60 },
        weightkg: 1.9,
        nfe: true,
        abilities: { 0: 'Oblivious' },
    },
    Beautifly: {
        types: ['Bug', 'Flying'],
        bs: { hp: 60, at: 70, df: 50, sa: 90, sd: 50, sp: 65 },
        weightkg: 28.4,
        abilities: { 0: 'Swarm' },
    },
    Beldum: {
        types: ['Steel', 'Psychic'],
        bs: { hp: 40, at: 55, df: 80, sa: 35, sd: 60, sp: 30 },
        weightkg: 95.2,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Clear Body' },
    },
    Blaziken: {
        types: ['Fire', 'Fighting'],
        bs: { hp: 80, at: 120, df: 70, sa: 110, sd: 70, sp: 80 },
        weightkg: 52,
        abilities: { 0: 'Blaze' },
    },
    Breloom: {
        types: ['Grass', 'Fighting'],
        bs: { hp: 60, at: 130, df: 80, sa: 60, sd: 60, sp: 70 },
        weightkg: 39.2,
        abilities: { 0: 'Effect Spore' },
    },
    Cacnea: {
        types: ['Grass'],
        bs: { hp: 50, at: 85, df: 40, sa: 85, sd: 40, sp: 35 },
        weightkg: 51.3,
        nfe: true,
        abilities: { 0: 'Sand Veil' },
    },
    Cacturne: {
        types: ['Grass', 'Dark'],
        bs: { hp: 70, at: 115, df: 60, sa: 115, sd: 60, sp: 55 },
        weightkg: 77.4,
        abilities: { 0: 'Sand Veil' },
    },
    Camerupt: {
        types: ['Fire', 'Ground'],
        bs: { hp: 70, at: 100, df: 70, sa: 105, sd: 75, sp: 40 },
        weightkg: 220,
        abilities: { 0: 'Magma Armor' },
    },
    Carvanha: {
        types: ['Water', 'Dark'],
        bs: { hp: 45, at: 90, df: 20, sa: 65, sd: 20, sp: 65 },
        weightkg: 20.8,
        nfe: true,
        abilities: { 0: 'Rough Skin' },
    },
    Cascoon: {
        types: ['Bug'],
        bs: { hp: 50, at: 35, df: 55, sa: 25, sd: 25, sp: 15 },
        weightkg: 11.5,
        abilities: { 0: 'Shed Skin' },
        nfe: true,
    },
    Castform: {
        types: ['Normal'],
        bs: { hp: 70, at: 70, df: 70, sa: 70, sd: 70, sp: 70 },
        weightkg: 0.8,
        abilities: { 0: 'Forecast' },
        otherFormes: ['Castform-Rainy', 'Castform-Snowy', 'Castform-Sunny'],
    },
    'Castform-Rainy': {
        types: ['Water'],
        bs: { hp: 70, at: 70, df: 70, sa: 70, sd: 70, sp: 70 },
        weightkg: 0.8,
        abilities: { 0: 'Forecast' },
        baseSpecies: 'Castform',
    },
    'Castform-Snowy': {
        types: ['Ice'],
        bs: { hp: 70, at: 70, df: 70, sa: 70, sd: 70, sp: 70 },
        weightkg: 0.8,
        abilities: { 0: 'Forecast' },
        baseSpecies: 'Castform',
    },
    'Castform-Sunny': {
        types: ['Fire'],
        bs: { hp: 70, at: 70, df: 70, sa: 70, sd: 70, sp: 70 },
        weightkg: 0.8,
        abilities: { 0: 'Forecast' },
        baseSpecies: 'Castform',
    },
    Chimecho: {
        types: ['Psychic'],
        bs: { hp: 65, at: 50, df: 70, sa: 95, sd: 80, sp: 65 },
        weightkg: 1,
        abilities: { 0: 'Levitate' },
    },
    Clamperl: {
        types: ['Water'],
        bs: { hp: 35, at: 64, df: 85, sa: 74, sd: 55, sp: 32 },
        weightkg: 52.5,
        nfe: true,
        abilities: { 0: 'Shell Armor' },
    },
    Claydol: {
        types: ['Ground', 'Psychic'],
        bs: { hp: 60, at: 70, df: 105, sa: 70, sd: 120, sp: 75 },
        weightkg: 108,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Combusken: {
        types: ['Fire', 'Fighting'],
        bs: { hp: 60, at: 85, df: 60, sa: 85, sd: 60, sp: 55 },
        weightkg: 19.5,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Corphish: {
        types: ['Water'],
        bs: { hp: 43, at: 80, df: 65, sa: 50, sd: 35, sp: 35 },
        weightkg: 11.5,
        nfe: true,
        abilities: { 0: 'Hyper Cutter' },
    },
    Cradily: {
        types: ['Rock', 'Grass'],
        bs: { hp: 86, at: 81, df: 97, sa: 81, sd: 107, sp: 43 },
        weightkg: 60.4,
        abilities: { 0: 'Suction Cups' },
    },
    Crawdaunt: {
        types: ['Water', 'Dark'],
        bs: { hp: 63, at: 120, df: 85, sa: 90, sd: 55, sp: 55 },
        weightkg: 32.8,
        abilities: { 0: 'Hyper Cutter' },
    },
    Delcatty: {
        types: ['Normal'],
        bs: { hp: 70, at: 65, df: 65, sa: 55, sd: 55, sp: 70 },
        weightkg: 32.6,
        abilities: { 0: 'Cute Charm' },
    },
    Deoxys: {
        types: ['Psychic'],
        bs: { hp: 50, at: 150, df: 50, sa: 150, sd: 50, sp: 150 },
        weightkg: 60.8,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        otherFormes: ['Deoxys-Attack', 'Deoxys-Defense', 'Deoxys-Speed'],
    },
    'Deoxys-Attack': {
        types: ['Psychic'],
        bs: { hp: 50, at: 180, df: 20, sa: 180, sd: 20, sp: 150 },
        weightkg: 60.8,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        baseSpecies: 'Deoxys',
    },
    'Deoxys-Defense': {
        types: ['Psychic'],
        bs: { hp: 50, at: 70, df: 160, sa: 70, sd: 160, sp: 90 },
        weightkg: 60.8,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        baseSpecies: 'Deoxys',
    },
    'Deoxys-Speed': {
        types: ['Psychic'],
        bs: { hp: 50, at: 95, df: 90, sa: 95, sd: 90, sp: 180 },
        weightkg: 60.8,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        baseSpecies: 'Deoxys',
    },
    Dusclops: {
        types: ['Ghost'],
        bs: { hp: 40, at: 70, df: 130, sa: 60, sd: 130, sp: 25 },
        weightkg: 30.6,
        abilities: { 0: 'Pressure' },
    },
    Duskull: {
        types: ['Ghost'],
        bs: { hp: 20, at: 40, df: 90, sa: 30, sd: 90, sp: 25 },
        weightkg: 15,
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Dustox: {
        types: ['Bug', 'Poison'],
        bs: { hp: 60, at: 50, df: 70, sa: 50, sd: 90, sp: 65 },
        weightkg: 31.6,
        abilities: { 0: 'Shield Dust' },
    },
    Electrike: {
        types: ['Electric'],
        bs: { hp: 40, at: 45, df: 40, sa: 65, sd: 40, sp: 65 },
        weightkg: 15.2,
        nfe: true,
        abilities: { 0: 'Static' },
    },
    Exploud: {
        types: ['Normal'],
        bs: { hp: 104, at: 91, df: 63, sa: 91, sd: 63, sp: 68 },
        weightkg: 84,
        abilities: { 0: 'Soundproof' },
    },
    Feebas: {
        types: ['Water'],
        bs: { hp: 20, at: 15, df: 20, sa: 10, sd: 55, sp: 80 },
        weightkg: 7.4,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Flygon: {
        types: ['Ground', 'Dragon'],
        bs: { hp: 80, at: 100, df: 80, sa: 80, sd: 80, sp: 100 },
        weightkg: 82,
        abilities: { 0: 'Levitate' },
    },
    Gardevoir: {
        types: ['Psychic'],
        bs: { hp: 68, at: 65, df: 65, sa: 125, sd: 115, sp: 80 },
        weightkg: 48.4,
        abilities: { 0: 'Synchronize' },
    },
    Glalie: {
        types: ['Ice'],
        bs: { hp: 80, at: 80, df: 80, sa: 80, sd: 80, sp: 80 },
        weightkg: 256.5,
        abilities: { 0: 'Inner Focus' },
    },
    Gorebyss: {
        types: ['Water'],
        bs: { hp: 55, at: 84, df: 105, sa: 114, sd: 75, sp: 52 },
        weightkg: 22.6,
        abilities: { 0: 'Swift Swim' },
    },
    Groudon: {
        types: ['Ground'],
        bs: { hp: 100, at: 150, df: 140, sa: 100, sd: 90, sp: 90 },
        weightkg: 950,
        gender: 'N',
        abilities: { 0: 'Drought' },
    },
    Grovyle: {
        types: ['Grass'],
        bs: { hp: 50, at: 65, df: 45, sa: 85, sd: 65, sp: 95 },
        weightkg: 21.6,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Grumpig: {
        types: ['Psychic'],
        bs: { hp: 80, at: 45, df: 65, sa: 90, sd: 110, sp: 80 },
        weightkg: 71.5,
        abilities: { 0: 'Thick Fat' },
    },
    Gulpin: {
        types: ['Poison'],
        bs: { hp: 70, at: 43, df: 53, sa: 43, sd: 53, sp: 40 },
        weightkg: 10.3,
        nfe: true,
        abilities: { 0: 'Liquid Ooze' },
    },
    Hariyama: {
        types: ['Fighting'],
        bs: { hp: 144, at: 120, df: 60, sa: 40, sd: 60, sp: 50 },
        weightkg: 253.8,
        abilities: { 0: 'Thick Fat' },
    },
    Huntail: {
        types: ['Water'],
        bs: { hp: 55, at: 104, df: 105, sa: 94, sd: 75, sp: 52 },
        weightkg: 27,
        abilities: { 0: 'Swift Swim' },
    },
    Illumise: {
        types: ['Bug'],
        bs: { hp: 65, at: 47, df: 55, sa: 73, sd: 75, sp: 85 },
        weightkg: 17.7,
        gender: 'F',
        abilities: { 0: 'Oblivious' },
    },
    Jirachi: {
        types: ['Steel', 'Psychic'],
        bs: { hp: 100, at: 100, df: 100, sa: 100, sd: 100, sp: 100 },
        weightkg: 1.1,
        gender: 'N',
        abilities: { 0: 'Serene Grace' },
    },
    Kecleon: {
        types: ['Normal'],
        bs: { hp: 60, at: 90, df: 70, sa: 60, sd: 120, sp: 40 },
        weightkg: 22,
        abilities: { 0: 'Color Change' },
    },
    Kirlia: {
        types: ['Psychic'],
        bs: { hp: 38, at: 35, df: 35, sa: 65, sd: 55, sp: 50 },
        weightkg: 20.2,
        nfe: true,
        abilities: { 0: 'Synchronize' },
    },
    Kyogre: {
        types: ['Water'],
        bs: { hp: 100, at: 100, df: 90, sa: 150, sd: 140, sp: 90 },
        weightkg: 352,
        gender: 'N',
        abilities: { 0: 'Drizzle' },
    },
    Lairon: {
        types: ['Steel', 'Rock'],
        bs: { hp: 60, at: 90, df: 140, sa: 50, sd: 50, sp: 40 },
        weightkg: 120,
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Latias: {
        types: ['Dragon', 'Psychic'],
        bs: { hp: 80, at: 80, df: 90, sa: 110, sd: 130, sp: 110 },
        weightkg: 40,
        gender: 'F',
        abilities: { 0: 'Levitate' },
    },
    Latios: {
        types: ['Dragon', 'Psychic'],
        bs: { hp: 80, at: 90, df: 80, sa: 130, sd: 110, sp: 110 },
        weightkg: 60,
        gender: 'M',
        abilities: { 0: 'Levitate' },
    },
    Lileep: {
        types: ['Rock', 'Grass'],
        bs: { hp: 66, at: 41, df: 77, sa: 61, sd: 87, sp: 23 },
        weightkg: 23.8,
        nfe: true,
        abilities: { 0: 'Suction Cups' },
    },
    Linoone: {
        types: ['Normal'],
        bs: { hp: 78, at: 70, df: 61, sa: 50, sd: 61, sp: 100 },
        weightkg: 32.5,
        abilities: { 0: 'Pickup' },
    },
    Lombre: {
        types: ['Water', 'Grass'],
        bs: { hp: 60, at: 50, df: 50, sa: 60, sd: 70, sp: 50 },
        weightkg: 32.5,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Lotad: {
        types: ['Water', 'Grass'],
        bs: { hp: 40, at: 30, df: 30, sa: 40, sd: 50, sp: 30 },
        weightkg: 2.6,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Loudred: {
        types: ['Normal'],
        bs: { hp: 84, at: 71, df: 43, sa: 71, sd: 43, sp: 48 },
        weightkg: 40.5,
        nfe: true,
        abilities: { 0: 'Soundproof' },
    },
    Ludicolo: {
        types: ['Water', 'Grass'],
        bs: { hp: 80, at: 70, df: 70, sa: 90, sd: 100, sp: 70 },
        weightkg: 55,
        abilities: { 0: 'Swift Swim' },
    },
    Lunatone: {
        types: ['Rock', 'Psychic'],
        bs: { hp: 70, at: 55, df: 65, sa: 95, sd: 85, sp: 70 },
        weightkg: 168,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Luvdisc: {
        types: ['Water'],
        bs: { hp: 43, at: 30, df: 55, sa: 40, sd: 65, sp: 97 },
        weightkg: 8.7,
        abilities: { 0: 'Swift Swim' },
    },
    Makuhita: {
        types: ['Fighting'],
        bs: { hp: 72, at: 60, df: 30, sa: 20, sd: 30, sp: 25 },
        weightkg: 86.4,
        nfe: true,
        abilities: { 0: 'Thick Fat' },
    },
    Manectric: {
        types: ['Electric'],
        bs: { hp: 70, at: 75, df: 60, sa: 105, sd: 60, sp: 105 },
        weightkg: 40.2,
        abilities: { 0: 'Static' },
    },
    Marshtomp: {
        types: ['Water', 'Ground'],
        bs: { hp: 70, at: 85, df: 70, sa: 60, sd: 70, sp: 50 },
        weightkg: 28,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Masquerain: {
        types: ['Bug', 'Flying'],
        bs: { hp: 70, at: 60, df: 62, sa: 80, sd: 82, sp: 60 },
        weightkg: 3.6,
        abilities: { 0: 'Intimidate' },
    },
    Mawile: {
        types: ['Steel'],
        bs: { hp: 50, at: 85, df: 85, sa: 55, sd: 55, sp: 50 },
        weightkg: 11.5,
        abilities: { 0: 'Hyper Cutter' },
    },
    Medicham: {
        types: ['Fighting', 'Psychic'],
        bs: { hp: 60, at: 60, df: 75, sa: 60, sd: 75, sp: 80 },
        weightkg: 31.5,
        abilities: { 0: 'Pure Power' },
    },
    Meditite: {
        types: ['Fighting', 'Psychic'],
        bs: { hp: 30, at: 40, df: 55, sa: 40, sd: 55, sp: 60 },
        weightkg: 11.2,
        nfe: true,
        abilities: { 0: 'Pure Power' },
    },
    Metagross: {
        types: ['Steel', 'Psychic'],
        bs: { hp: 80, at: 135, df: 130, sa: 95, sd: 90, sp: 70 },
        weightkg: 550,
        gender: 'N',
        abilities: { 0: 'Clear Body' },
    },
    Metang: {
        types: ['Steel', 'Psychic'],
        bs: { hp: 60, at: 75, df: 100, sa: 55, sd: 80, sp: 50 },
        weightkg: 202.5,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Clear Body' },
    },
    Mightyena: {
        types: ['Dark'],
        bs: { hp: 70, at: 90, df: 70, sa: 60, sd: 60, sp: 70 },
        weightkg: 37,
        abilities: { 0: 'Intimidate' },
    },
    Milotic: {
        types: ['Water'],
        bs: { hp: 95, at: 60, df: 79, sa: 100, sd: 125, sp: 81 },
        weightkg: 162,
        abilities: { 0: 'Marvel Scale' },
    },
    Minun: {
        types: ['Electric'],
        bs: { hp: 60, at: 40, df: 50, sa: 75, sd: 85, sp: 95 },
        weightkg: 4.2,
        abilities: { 0: 'Minus' },
    },
    Mudkip: {
        types: ['Water'],
        bs: { hp: 50, at: 70, df: 50, sa: 50, sd: 50, sp: 40 },
        weightkg: 7.6,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Nincada: {
        types: ['Bug', 'Ground'],
        bs: { hp: 31, at: 45, df: 90, sa: 30, sd: 30, sp: 40 },
        weightkg: 5.5,
        nfe: true,
        abilities: { 0: 'Compound Eyes' },
    },
    Ninjask: {
        types: ['Bug', 'Flying'],
        bs: { hp: 61, at: 90, df: 45, sa: 50, sd: 50, sp: 160 },
        weightkg: 12,
        abilities: { 0: 'Speed Boost' },
    },
    Nosepass: {
        types: ['Rock'],
        bs: { hp: 30, at: 45, df: 135, sa: 45, sd: 90, sp: 30 },
        weightkg: 97,
        abilities: { 0: 'Sturdy' },
    },
    Numel: {
        types: ['Fire', 'Ground'],
        bs: { hp: 60, at: 60, df: 40, sa: 65, sd: 45, sp: 35 },
        weightkg: 24,
        nfe: true,
        abilities: { 0: 'Oblivious' },
    },
    Nuzleaf: {
        types: ['Grass', 'Dark'],
        bs: { hp: 70, at: 70, df: 40, sa: 60, sd: 40, sp: 60 },
        weightkg: 28,
        nfe: true,
        abilities: { 0: 'Chlorophyll' },
    },
    Pelipper: {
        types: ['Water', 'Flying'],
        bs: { hp: 60, at: 50, df: 100, sa: 85, sd: 70, sp: 65 },
        weightkg: 28,
        abilities: { 0: 'Keen Eye' },
    },
    Plusle: {
        types: ['Electric'],
        bs: { hp: 60, at: 50, df: 40, sa: 85, sd: 75, sp: 95 },
        weightkg: 4.2,
        abilities: { 0: 'Plus' },
    },
    Poochyena: {
        types: ['Dark'],
        bs: { hp: 35, at: 55, df: 35, sa: 30, sd: 30, sp: 35 },
        weightkg: 13.6,
        nfe: true,
        abilities: { 0: 'Run Away' },
    },
    Ralts: {
        types: ['Psychic'],
        bs: { hp: 28, at: 25, df: 25, sa: 45, sd: 35, sp: 40 },
        weightkg: 6.6,
        nfe: true,
        abilities: { 0: 'Synchronize' },
    },
    Rayquaza: {
        types: ['Dragon', 'Flying'],
        bs: { hp: 105, at: 150, df: 90, sa: 150, sd: 90, sp: 95 },
        weightkg: 206.5,
        gender: 'N',
        abilities: { 0: 'Air Lock' },
    },
    Regice: {
        types: ['Ice'],
        bs: { hp: 80, at: 50, df: 100, sa: 100, sd: 200, sp: 50 },
        weightkg: 175,
        gender: 'N',
        abilities: { 0: 'Clear Body' },
    },
    Regirock: {
        types: ['Rock'],
        bs: { hp: 80, at: 100, df: 200, sa: 50, sd: 100, sp: 50 },
        weightkg: 230,
        gender: 'N',
        abilities: { 0: 'Clear Body' },
    },
    Registeel: {
        types: ['Steel'],
        bs: { hp: 80, at: 75, df: 150, sa: 75, sd: 150, sp: 50 },
        weightkg: 205,
        gender: 'N',
        abilities: { 0: 'Clear Body' },
    },
    Relicanth: {
        types: ['Water', 'Rock'],
        bs: { hp: 100, at: 90, df: 130, sa: 45, sd: 65, sp: 55 },
        weightkg: 23.4,
        abilities: { 0: 'Swift Swim' },
    },
    Roselia: {
        types: ['Grass', 'Poison'],
        bs: { hp: 50, at: 60, df: 45, sa: 100, sd: 80, sp: 65 },
        weightkg: 2,
        abilities: { 0: 'Natural Cure' },
    },
    Sableye: {
        types: ['Dark', 'Ghost'],
        bs: { hp: 50, at: 75, df: 75, sa: 65, sd: 65, sp: 50 },
        weightkg: 11,
        abilities: { 0: 'Keen Eye' },
    },
    Salamence: {
        types: ['Dragon', 'Flying'],
        bs: { hp: 95, at: 135, df: 80, sa: 110, sd: 80, sp: 100 },
        weightkg: 102.6,
        abilities: { 0: 'Intimidate' },
    },
    Sceptile: {
        types: ['Grass'],
        bs: { hp: 70, at: 85, df: 65, sa: 105, sd: 85, sp: 120 },
        weightkg: 52.2,
        abilities: { 0: 'Overgrow' },
    },
    Sealeo: {
        types: ['Ice', 'Water'],
        bs: { hp: 90, at: 60, df: 70, sa: 75, sd: 70, sp: 45 },
        weightkg: 87.6,
        nfe: true,
        abilities: { 0: 'Thick Fat' },
    },
    Seedot: {
        types: ['Grass'],
        bs: { hp: 40, at: 40, df: 50, sa: 30, sd: 30, sp: 30 },
        weightkg: 4,
        nfe: true,
        abilities: { 0: 'Chlorophyll' },
    },
    Seviper: {
        types: ['Poison'],
        bs: { hp: 73, at: 100, df: 60, sa: 100, sd: 60, sp: 65 },
        weightkg: 52.5,
        abilities: { 0: 'Shed Skin' },
    },
    Sharpedo: {
        types: ['Water', 'Dark'],
        bs: { hp: 70, at: 120, df: 40, sa: 95, sd: 40, sp: 95 },
        weightkg: 88.8,
        abilities: { 0: 'Rough Skin' },
    },
    Shedinja: {
        types: ['Bug', 'Ghost'],
        bs: { hp: 1, at: 90, df: 45, sa: 30, sd: 30, sp: 40 },
        weightkg: 1.2,
        gender: 'N',
        abilities: { 0: 'Wonder Guard' },
    },
    Shelgon: {
        types: ['Dragon'],
        bs: { hp: 65, at: 95, df: 100, sa: 60, sd: 50, sp: 50 },
        weightkg: 110.5,
        nfe: true,
        abilities: { 0: 'Rock Head' },
    },
    Shiftry: {
        types: ['Grass', 'Dark'],
        bs: { hp: 90, at: 100, df: 60, sa: 90, sd: 60, sp: 80 },
        weightkg: 59.6,
        abilities: { 0: 'Chlorophyll' },
    },
    Shroomish: {
        types: ['Grass'],
        bs: { hp: 60, at: 40, df: 60, sa: 40, sd: 60, sp: 35 },
        weightkg: 4.5,
        nfe: true,
        abilities: { 0: 'Effect Spore' },
    },
    Shuppet: {
        types: ['Ghost'],
        bs: { hp: 44, at: 75, df: 35, sa: 63, sd: 33, sp: 45 },
        weightkg: 2.3,
        nfe: true,
        abilities: { 0: 'Insomnia' },
    },
    Silcoon: {
        types: ['Bug'],
        bs: { hp: 50, at: 35, df: 55, sa: 25, sd: 25, sp: 15 },
        weightkg: 10,
        nfe: true,
        abilities: { 0: 'Shed Skin' },
    },
    Skitty: {
        types: ['Normal'],
        bs: { hp: 50, at: 45, df: 45, sa: 35, sd: 35, sp: 50 },
        weightkg: 11,
        nfe: true,
        abilities: { 0: 'Cute Charm' },
    },
    Slaking: {
        types: ['Normal'],
        bs: { hp: 150, at: 160, df: 100, sa: 95, sd: 65, sp: 100 },
        weightkg: 130.5,
        abilities: { 0: 'Truant' },
    },
    Slakoth: {
        types: ['Normal'],
        bs: { hp: 60, at: 60, df: 60, sa: 35, sd: 35, sp: 30 },
        weightkg: 24,
        nfe: true,
        abilities: { 0: 'Truant' },
    },
    Snorunt: {
        types: ['Ice'],
        bs: { hp: 50, at: 50, df: 50, sa: 50, sd: 50, sp: 50 },
        weightkg: 16.8,
        nfe: true,
        abilities: { 0: 'Inner Focus' },
    },
    Solrock: {
        types: ['Rock', 'Psychic'],
        bs: { hp: 70, at: 95, df: 85, sa: 55, sd: 65, sp: 70 },
        weightkg: 154,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Spheal: {
        types: ['Ice', 'Water'],
        bs: { hp: 70, at: 40, df: 50, sa: 55, sd: 50, sp: 25 },
        weightkg: 39.5,
        nfe: true,
        abilities: { 0: 'Thick Fat' },
    },
    Spinda: {
        types: ['Normal'],
        bs: { hp: 60, at: 60, df: 60, sa: 60, sd: 60, sp: 60 },
        weightkg: 5,
        abilities: { 0: 'Own Tempo' },
    },
    Spoink: {
        types: ['Psychic'],
        bs: { hp: 60, at: 25, df: 35, sa: 70, sd: 80, sp: 60 },
        weightkg: 30.6,
        nfe: true,
        abilities: { 0: 'Thick Fat' },
    },
    Surskit: {
        types: ['Bug', 'Water'],
        bs: { hp: 40, at: 30, df: 32, sa: 50, sd: 52, sp: 65 },
        weightkg: 1.7,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Swablu: {
        types: ['Normal', 'Flying'],
        bs: { hp: 45, at: 40, df: 60, sa: 40, sd: 75, sp: 50 },
        weightkg: 1.2,
        nfe: true,
        abilities: { 0: 'Natural Cure' },
    },
    Swalot: {
        types: ['Poison'],
        bs: { hp: 100, at: 73, df: 83, sa: 73, sd: 83, sp: 55 },
        weightkg: 80,
        abilities: { 0: 'Liquid Ooze' },
    },
    Swampert: {
        types: ['Water', 'Ground'],
        bs: { hp: 100, at: 110, df: 90, sa: 85, sd: 90, sp: 60 },
        weightkg: 81.9,
        abilities: { 0: 'Torrent' },
    },
    Swellow: {
        types: ['Normal', 'Flying'],
        bs: { hp: 60, at: 85, df: 60, sa: 50, sd: 50, sp: 125 },
        weightkg: 19.8,
        abilities: { 0: 'Guts' },
    },
    Taillow: {
        types: ['Normal', 'Flying'],
        bs: { hp: 40, at: 55, df: 30, sa: 30, sd: 30, sp: 85 },
        weightkg: 2.3,
        nfe: true,
        abilities: { 0: 'Guts' },
    },
    Torchic: {
        types: ['Fire'],
        bs: { hp: 45, at: 60, df: 40, sa: 70, sd: 50, sp: 45 },
        weightkg: 2.5,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Torkoal: {
        types: ['Fire'],
        bs: { hp: 70, at: 85, df: 140, sa: 85, sd: 70, sp: 20 },
        weightkg: 80.4,
        abilities: { 0: 'White Smoke' },
    },
    Trapinch: {
        types: ['Ground'],
        bs: { hp: 45, at: 100, df: 45, sa: 45, sd: 45, sp: 10 },
        weightkg: 15,
        nfe: true,
        abilities: { 0: 'Hyper Cutter' },
    },
    Treecko: {
        types: ['Grass'],
        bs: { hp: 40, at: 45, df: 35, sa: 65, sd: 55, sp: 70 },
        weightkg: 5,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Tropius: {
        types: ['Grass', 'Flying'],
        bs: { hp: 99, at: 68, df: 83, sa: 72, sd: 87, sp: 51 },
        weightkg: 100,
        abilities: { 0: 'Chlorophyll' },
    },
    Vibrava: {
        types: ['Ground', 'Dragon'],
        bs: { hp: 50, at: 70, df: 50, sa: 50, sd: 50, sp: 70 },
        weightkg: 15.3,
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Vigoroth: {
        types: ['Normal'],
        bs: { hp: 80, at: 80, df: 80, sa: 55, sd: 55, sp: 90 },
        weightkg: 46.5,
        nfe: true,
        abilities: { 0: 'Vital Spirit' },
    },
    Volbeat: {
        types: ['Bug'],
        bs: { hp: 65, at: 73, df: 55, sa: 47, sd: 75, sp: 85 },
        weightkg: 17.7,
        gender: 'M',
        abilities: { 0: 'Illuminate' },
    },
    Wailmer: {
        types: ['Water'],
        bs: { hp: 130, at: 70, df: 35, sa: 70, sd: 35, sp: 60 },
        weightkg: 130,
        nfe: true,
        abilities: { 0: 'Water Veil' },
    },
    Wailord: {
        types: ['Water'],
        bs: { hp: 170, at: 90, df: 45, sa: 90, sd: 45, sp: 60 },
        weightkg: 398,
        abilities: { 0: 'Water Veil' },
    },
    Walrein: {
        types: ['Ice', 'Water'],
        bs: { hp: 110, at: 80, df: 90, sa: 95, sd: 90, sp: 65 },
        weightkg: 150.6,
        abilities: { 0: 'Thick Fat' },
    },
    Whiscash: {
        types: ['Water', 'Ground'],
        bs: { hp: 110, at: 78, df: 73, sa: 76, sd: 71, sp: 60 },
        weightkg: 23.6,
        abilities: { 0: 'Oblivious' },
    },
    Whismur: {
        types: ['Normal'],
        bs: { hp: 64, at: 51, df: 23, sa: 51, sd: 23, sp: 28 },
        weightkg: 16.3,
        nfe: true,
        abilities: { 0: 'Soundproof' },
    },
    Wingull: {
        types: ['Water', 'Flying'],
        bs: { hp: 40, at: 30, df: 30, sa: 55, sd: 30, sp: 85 },
        weightkg: 9.5,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Wurmple: {
        types: ['Bug'],
        bs: { hp: 45, at: 45, df: 35, sa: 20, sd: 30, sp: 20 },
        weightkg: 3.6,
        nfe: true,
        abilities: { 0: 'Shield Dust' },
    },
    Wynaut: {
        types: ['Psychic'],
        bs: { hp: 95, at: 23, df: 48, sa: 23, sd: 48, sp: 23 },
        weightkg: 14,
        nfe: true,
        abilities: { 0: 'Shadow Tag' },
    },
    Zangoose: {
        types: ['Normal'],
        bs: { hp: 73, at: 115, df: 60, sa: 60, sd: 60, sp: 90 },
        weightkg: 40.3,
        abilities: { 0: 'Immunity' },
    },
    Zigzagoon: {
        types: ['Normal'],
        bs: { hp: 38, at: 30, df: 41, sa: 30, sd: 41, sp: 60 },
        weightkg: 17.5,
        nfe: true,
        abilities: { 0: 'Pickup' },
    },
};
const ADV = (0, util_1.extend)(true, {}, GSC, ADV_PATCH);
const DPP_PATCH = {
    Aipom: { nfe: true },
    Dusclops: { nfe: true },
    Electabuzz: { nfe: true },
    Gligar: { nfe: true },
    Lickitung: { nfe: true },
    Magmar: { nfe: true },
    Magneton: { nfe: true },
    Misdreavus: { nfe: true },
    Murkrow: { nfe: true },
    Nosepass: { nfe: true },
    Piloswine: { nfe: true },
    Pichu: { otherFormes: ['Pichu-Spiky-eared'] },
    Porygon2: { nfe: true },
    Rhydon: { nfe: true },
    Roselia: { nfe: true },
    Sneasel: { nfe: true },
    Tangela: { nfe: true },
    Togetic: { nfe: true },
    Yanma: { nfe: true },
    Abomasnow: {
        types: ['Grass', 'Ice'],
        bs: { hp: 90, at: 92, df: 75, sa: 92, sd: 85, sp: 60 },
        weightkg: 135.5,
        abilities: { 0: 'Snow Warning' },
    },
    Ambipom: {
        types: ['Normal'],
        bs: { hp: 75, at: 100, df: 66, sa: 60, sd: 66, sp: 115 },
        weightkg: 20.3,
        abilities: { 0: 'Technician' },
    },
    Arceus: {
        types: ['Normal'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        otherFormes: [
            'Arceus-Bug',
            'Arceus-Dark',
            'Arceus-Dragon',
            'Arceus-Electric',
            'Arceus-Fighting',
            'Arceus-Fire',
            'Arceus-Flying',
            'Arceus-Ghost',
            'Arceus-Grass',
            'Arceus-Ground',
            'Arceus-Ice',
            'Arceus-Poison',
            'Arceus-Psychic',
            'Arceus-Rock',
            'Arceus-Steel',
            'Arceus-Water',
        ],
    },
    'Arceus-Bug': {
        types: ['Bug'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Dark': {
        types: ['Dark'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Dragon': {
        types: ['Dragon'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Electric': {
        types: ['Electric'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Fighting': {
        types: ['Fighting'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Fire': {
        types: ['Fire'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Flying': {
        types: ['Flying'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Ghost': {
        types: ['Ghost'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Grass': {
        types: ['Grass'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Ground': {
        types: ['Ground'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Ice': {
        types: ['Ice'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Poison': {
        types: ['Poison'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Psychic': {
        types: ['Psychic'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Rock': {
        types: ['Rock'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Steel': {
        types: ['Steel'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    'Arceus-Water': {
        types: ['Water'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    Arghonaut: {
        types: ['Water', 'Fighting'],
        bs: { hp: 105, at: 110, df: 95, sa: 70, sd: 100, sp: 75 },
        weightkg: 151,
        abilities: { 0: 'Unaware' },
    },
    Azelf: {
        types: ['Psychic'],
        bs: { hp: 75, at: 125, df: 70, sa: 125, sd: 70, sp: 115 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Bastiodon: {
        types: ['Rock', 'Steel'],
        bs: { hp: 60, at: 52, df: 168, sa: 47, sd: 138, sp: 30 },
        weightkg: 149.5,
        abilities: { 0: 'Sturdy' },
    },
    Bibarel: {
        types: ['Normal', 'Water'],
        bs: { hp: 79, at: 85, df: 60, sa: 55, sd: 60, sp: 71 },
        weightkg: 31.5,
        abilities: { 0: 'Simple' },
    },
    Bidoof: {
        types: ['Normal'],
        bs: { hp: 59, at: 45, df: 40, sa: 35, sd: 40, sp: 31 },
        weightkg: 20,
        nfe: true,
        abilities: { 0: 'Simple' },
    },
    Bonsly: {
        types: ['Rock'],
        bs: { hp: 50, at: 80, df: 95, sa: 10, sd: 45, sp: 10 },
        weightkg: 15,
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Breezi: {
        types: ['Poison', 'Flying'],
        bs: { hp: 50, at: 46, df: 69, sa: 60, sd: 50, sp: 75 },
        weightkg: 0.6,
        nfe: true,
        abilities: { 0: 'Unburden' },
    },
    Bronzong: {
        types: ['Steel', 'Psychic'],
        bs: { hp: 67, at: 89, df: 116, sa: 79, sd: 116, sp: 33 },
        weightkg: 187,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Bronzor: {
        types: ['Steel', 'Psychic'],
        bs: { hp: 57, at: 24, df: 86, sa: 24, sd: 86, sp: 23 },
        weightkg: 60.5,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Budew: {
        types: ['Grass', 'Poison'],
        bs: { hp: 40, at: 30, df: 35, sa: 50, sd: 70, sp: 55 },
        weightkg: 1.2,
        nfe: true,
        abilities: { 0: 'Natural Cure' },
    },
    Buizel: {
        types: ['Water'],
        bs: { hp: 55, at: 65, df: 35, sa: 60, sd: 30, sp: 85 },
        weightkg: 29.5,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Buneary: {
        types: ['Normal'],
        bs: { hp: 55, at: 66, df: 44, sa: 44, sd: 56, sp: 85 },
        weightkg: 5.5,
        nfe: true,
        abilities: { 0: 'Run Away' },
    },
    Burmy: {
        types: ['Bug'],
        bs: { hp: 40, at: 29, df: 45, sa: 29, sd: 45, sp: 36 },
        weightkg: 3.4,
        nfe: true,
        abilities: { 0: 'Shed Skin' },
    },
    Carnivine: {
        types: ['Grass'],
        bs: { hp: 74, at: 100, df: 72, sa: 90, sd: 72, sp: 46 },
        weightkg: 27,
        abilities: { 0: 'Levitate' },
    },
    Chatot: {
        types: ['Normal', 'Flying'],
        bs: { hp: 76, at: 65, df: 45, sa: 92, sd: 42, sp: 91 },
        weightkg: 1.9,
        abilities: { 0: 'Keen Eye' },
    },
    Cherrim: {
        types: ['Grass'],
        bs: { hp: 70, at: 60, df: 70, sa: 87, sd: 78, sp: 85 },
        weightkg: 9.3,
        abilities: { 0: 'Flower Gift' },
        otherFormes: ['Cherrim-Sunshine'],
    },
    'Cherrim-Sunshine': {
        types: ['Grass'],
        bs: { hp: 70, at: 60, df: 70, sa: 87, sd: 78, sp: 85 },
        weightkg: 9.3,
        abilities: { 0: 'Flower Gift' },
        baseSpecies: 'Cherrim',
    },
    Cherubi: {
        types: ['Grass'],
        bs: { hp: 45, at: 35, df: 45, sa: 62, sd: 53, sp: 35 },
        weightkg: 3.3,
        nfe: true,
        abilities: { 0: 'Chlorophyll' },
    },
    Chimchar: {
        types: ['Fire'],
        bs: { hp: 44, at: 58, df: 44, sa: 58, sd: 44, sp: 61 },
        weightkg: 6.2,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Chingling: {
        types: ['Psychic'],
        bs: { hp: 45, at: 30, df: 50, sa: 65, sd: 50, sp: 45 },
        weightkg: 0.6,
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Colossoil: {
        types: ['Ground', 'Dark'],
        bs: { hp: 133, at: 122, df: 72, sa: 71, sd: 72, sp: 95 },
        weightkg: 683.6,
        abilities: { 0: 'Rebound' },
    },
    Combee: {
        types: ['Bug', 'Flying'],
        bs: { hp: 30, at: 30, df: 42, sa: 30, sd: 42, sp: 70 },
        weightkg: 5.5,
        nfe: true,
        abilities: { 0: 'Honey Gather' },
    },
    Cranidos: {
        types: ['Rock'],
        bs: { hp: 67, at: 125, df: 40, sa: 30, sd: 30, sp: 58 },
        weightkg: 31.5,
        nfe: true,
        abilities: { 0: 'Mold Breaker' },
    },
    Cresselia: {
        types: ['Psychic'],
        bs: { hp: 120, at: 70, df: 120, sa: 75, sd: 130, sp: 85 },
        weightkg: 85.6,
        gender: 'F',
        abilities: { 0: 'Levitate' },
    },
    Croagunk: {
        types: ['Poison', 'Fighting'],
        bs: { hp: 48, at: 61, df: 40, sa: 61, sd: 40, sp: 50 },
        weightkg: 23,
        nfe: true,
        abilities: { 0: 'Anticipation' },
    },
    Cyclohm: {
        types: ['Electric', 'Dragon'],
        bs: { hp: 108, at: 60, df: 118, sa: 112, sd: 70, sp: 80 },
        weightkg: 59,
        abilities: { 0: 'Shield Dust' },
    },
    Darkrai: {
        types: ['Dark'],
        bs: { hp: 70, at: 90, df: 90, sa: 135, sd: 90, sp: 125 },
        weightkg: 50.5,
        gender: 'N',
        abilities: { 0: 'Bad Dreams' },
    },
    Dialga: {
        types: ['Steel', 'Dragon'],
        bs: { hp: 100, at: 120, df: 120, sa: 150, sd: 100, sp: 90 },
        weightkg: 683,
        gender: 'N',
        abilities: { 0: 'Pressure' },
    },
    Dorsoil: {
        types: ['Ground'],
        bs: { hp: 103, at: 72, df: 52, sa: 61, sd: 52, sp: 65 },
        weightkg: 145,
        nfe: true,
        abilities: { 0: 'Oblivious' },
    },
    Drapion: {
        types: ['Poison', 'Dark'],
        bs: { hp: 70, at: 90, df: 110, sa: 60, sd: 75, sp: 95 },
        weightkg: 61.5,
        abilities: { 0: 'Battle Armor' },
    },
    Drifblim: {
        types: ['Ghost', 'Flying'],
        bs: { hp: 150, at: 80, df: 44, sa: 90, sd: 54, sp: 80 },
        weightkg: 15,
        abilities: { 0: 'Aftermath' },
    },
    Drifloon: {
        types: ['Ghost', 'Flying'],
        bs: { hp: 90, at: 50, df: 34, sa: 60, sd: 44, sp: 70 },
        weightkg: 1.2,
        nfe: true,
        abilities: { 0: 'Aftermath' },
    },
    Duohm: {
        types: ['Electric', 'Dragon'],
        bs: { hp: 88, at: 40, df: 103, sa: 77, sd: 60, sp: 60 },
        weightkg: 19.2,
        nfe: true,
        abilities: { 0: 'Shield Dust' },
    },
    Dusknoir: {
        types: ['Ghost'],
        bs: { hp: 45, at: 100, df: 135, sa: 65, sd: 135, sp: 45 },
        weightkg: 106.6,
        abilities: { 0: 'Pressure' },
    },
    Electivire: {
        types: ['Electric'],
        bs: { hp: 75, at: 123, df: 67, sa: 95, sd: 85, sp: 95 },
        weightkg: 138.6,
        abilities: { 0: 'Motor Drive' },
    },
    Embirch: {
        types: ['Fire', 'Grass'],
        bs: { hp: 60, at: 40, df: 55, sa: 65, sd: 40, sp: 60 },
        weightkg: 15,
        nfe: true,
        abilities: { 0: 'Reckless' },
    },
    Empoleon: {
        types: ['Water', 'Steel'],
        bs: { hp: 84, at: 86, df: 88, sa: 111, sd: 101, sp: 60 },
        weightkg: 84.5,
        abilities: { 0: 'Torrent' },
    },
    Fidgit: {
        types: ['Poison', 'Ground'],
        bs: { hp: 95, at: 76, df: 109, sa: 90, sd: 80, sp: 105 },
        weightkg: 53,
        abilities: { 0: 'Persistent' },
    },
    Finneon: {
        types: ['Water'],
        bs: { hp: 49, at: 49, df: 56, sa: 49, sd: 61, sp: 66 },
        weightkg: 7,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Flarelm: {
        types: ['Fire', 'Grass'],
        bs: { hp: 90, at: 50, df: 95, sa: 75, sd: 70, sp: 40 },
        weightkg: 73,
        nfe: true,
        abilities: { 0: 'Rock Head' },
    },
    Floatzel: {
        types: ['Water'],
        bs: { hp: 85, at: 105, df: 55, sa: 85, sd: 50, sp: 115 },
        weightkg: 33.5,
        abilities: { 0: 'Swift Swim' },
    },
    Froslass: {
        types: ['Ice', 'Ghost'],
        bs: { hp: 70, at: 80, df: 70, sa: 80, sd: 70, sp: 110 },
        weightkg: 26.6,
        gender: 'F',
        abilities: { 0: 'Snow Cloak' },
    },
    Gabite: {
        types: ['Dragon', 'Ground'],
        bs: { hp: 68, at: 90, df: 65, sa: 50, sd: 55, sp: 82 },
        weightkg: 56,
        nfe: true,
        abilities: { 0: 'Sand Veil' },
    },
    Gallade: {
        types: ['Psychic', 'Fighting'],
        bs: { hp: 68, at: 125, df: 65, sa: 65, sd: 115, sp: 80 },
        weightkg: 52,
        gender: 'M',
        abilities: { 0: 'Steadfast' },
    },
    Garchomp: {
        types: ['Dragon', 'Ground'],
        bs: { hp: 108, at: 130, df: 95, sa: 80, sd: 85, sp: 102 },
        weightkg: 95,
        abilities: { 0: 'Sand Veil' },
    },
    Gastrodon: {
        types: ['Water', 'Ground'],
        bs: { hp: 111, at: 83, df: 68, sa: 92, sd: 82, sp: 39 },
        weightkg: 29.9,
        abilities: { 0: 'Sticky Hold' },
    },
    Gible: {
        types: ['Dragon', 'Ground'],
        bs: { hp: 58, at: 70, df: 45, sa: 40, sd: 45, sp: 42 },
        weightkg: 20.5,
        nfe: true,
        abilities: { 0: 'Sand Veil' },
    },
    Giratina: {
        types: ['Ghost', 'Dragon'],
        bs: { hp: 150, at: 100, df: 120, sa: 100, sd: 120, sp: 90 },
        weightkg: 750,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        otherFormes: ['Giratina-Origin'],
    },
    'Giratina-Origin': {
        types: ['Ghost', 'Dragon'],
        bs: { hp: 150, at: 120, df: 100, sa: 120, sd: 100, sp: 90 },
        weightkg: 650,
        gender: 'N',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Giratina',
    },
    Glaceon: {
        types: ['Ice'],
        bs: { hp: 65, at: 60, df: 110, sa: 130, sd: 95, sp: 65 },
        weightkg: 25.9,
        abilities: { 0: 'Snow Cloak' },
    },
    Glameow: {
        types: ['Normal'],
        bs: { hp: 49, at: 55, df: 42, sa: 42, sd: 37, sp: 85 },
        weightkg: 3.9,
        nfe: true,
        abilities: { 0: 'Limber' },
    },
    Gliscor: {
        types: ['Ground', 'Flying'],
        bs: { hp: 75, at: 95, df: 125, sa: 45, sd: 75, sp: 95 },
        weightkg: 42.5,
        abilities: { 0: 'Hyper Cutter' },
    },
    Grotle: {
        types: ['Grass'],
        bs: { hp: 75, at: 89, df: 85, sa: 55, sd: 65, sp: 36 },
        weightkg: 97,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Happiny: {
        types: ['Normal'],
        bs: { hp: 100, at: 5, df: 5, sa: 15, sd: 65, sp: 30 },
        weightkg: 24.4,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Natural Cure' },
    },
    Heatran: {
        types: ['Fire', 'Steel'],
        bs: { hp: 91, at: 90, df: 106, sa: 130, sd: 106, sp: 77 },
        weightkg: 430,
        abilities: { 0: 'Flash Fire' },
    },
    Hippopotas: {
        types: ['Ground'],
        bs: { hp: 68, at: 72, df: 78, sa: 38, sd: 42, sp: 32 },
        weightkg: 49.5,
        nfe: true,
        abilities: { 0: 'Sand Stream' },
    },
    Hippowdon: {
        types: ['Ground'],
        bs: { hp: 108, at: 112, df: 118, sa: 68, sd: 72, sp: 47 },
        weightkg: 300,
        abilities: { 0: 'Sand Stream' },
    },
    Honchkrow: {
        types: ['Dark', 'Flying'],
        bs: { hp: 100, at: 125, df: 52, sa: 105, sd: 52, sp: 71 },
        weightkg: 27.3,
        abilities: { 0: 'Insomnia' },
    },
    Infernape: {
        types: ['Fire', 'Fighting'],
        bs: { hp: 76, at: 104, df: 71, sa: 104, sd: 71, sp: 108 },
        weightkg: 55,
        abilities: { 0: 'Blaze' },
    },
    Kitsunoh: {
        types: ['Ghost', 'Steel'],
        bs: { hp: 80, at: 103, df: 85, sa: 55, sd: 80, sp: 110 },
        weightkg: 51,
        abilities: { 0: 'Frisk' },
    },
    Kricketot: {
        types: ['Bug'],
        bs: { hp: 37, at: 25, df: 41, sa: 25, sd: 41, sp: 25 },
        weightkg: 2.2,
        nfe: true,
        abilities: { 0: 'Shed Skin' },
    },
    Kricketune: {
        types: ['Bug'],
        bs: { hp: 77, at: 85, df: 51, sa: 55, sd: 51, sp: 65 },
        weightkg: 25.5,
        abilities: { 0: 'Swarm' },
    },
    Krilowatt: {
        types: ['Electric', 'Water'],
        bs: { hp: 151, at: 84, df: 73, sa: 83, sd: 74, sp: 105 },
        weightkg: 10.6,
        abilities: { 0: 'Trace' },
    },
    Leafeon: {
        types: ['Grass'],
        bs: { hp: 65, at: 110, df: 130, sa: 60, sd: 65, sp: 95 },
        weightkg: 25.5,
        abilities: { 0: 'Leaf Guard' },
    },
    Lickilicky: {
        types: ['Normal'],
        bs: { hp: 110, at: 85, df: 95, sa: 80, sd: 95, sp: 50 },
        weightkg: 140,
        abilities: { 0: 'Own Tempo' },
    },
    Lopunny: {
        types: ['Normal'],
        bs: { hp: 65, at: 76, df: 84, sa: 54, sd: 96, sp: 105 },
        weightkg: 33.3,
        abilities: { 0: 'Cute Charm' },
    },
    Lucario: {
        types: ['Fighting', 'Steel'],
        bs: { hp: 70, at: 110, df: 70, sa: 115, sd: 70, sp: 90 },
        weightkg: 54,
        abilities: { 0: 'Steadfast' },
    },
    Lumineon: {
        types: ['Water'],
        bs: { hp: 69, at: 69, df: 76, sa: 69, sd: 86, sp: 91 },
        weightkg: 24,
        abilities: { 0: 'Swift Swim' },
    },
    Luxio: {
        types: ['Electric'],
        bs: { hp: 60, at: 85, df: 49, sa: 60, sd: 49, sp: 60 },
        weightkg: 30.5,
        nfe: true,
        abilities: { 0: 'Rivalry' },
    },
    Luxray: {
        types: ['Electric'],
        bs: { hp: 80, at: 120, df: 79, sa: 95, sd: 79, sp: 70 },
        weightkg: 42,
        abilities: { 0: 'Rivalry' },
    },
    Magmortar: {
        types: ['Fire'],
        bs: { hp: 75, at: 95, df: 67, sa: 125, sd: 95, sp: 83 },
        weightkg: 68,
        abilities: { 0: 'Flame Body' },
    },
    Magnezone: {
        types: ['Electric', 'Steel'],
        bs: { hp: 70, at: 70, df: 115, sa: 130, sd: 90, sp: 60 },
        weightkg: 180,
        gender: 'N',
        abilities: { 0: 'Magnet Pull' },
    },
    Mamoswine: {
        types: ['Ice', 'Ground'],
        bs: { hp: 110, at: 130, df: 80, sa: 70, sd: 60, sp: 80 },
        weightkg: 291,
        abilities: { 0: 'Oblivious' },
    },
    Manaphy: {
        types: ['Water'],
        bs: { hp: 100, at: 100, df: 100, sa: 100, sd: 100, sp: 100 },
        weightkg: 1.4,
        gender: 'N',
        abilities: { 0: 'Hydration' },
    },
    Mantyke: {
        types: ['Water', 'Flying'],
        bs: { hp: 45, at: 20, df: 50, sa: 60, sd: 120, sp: 50 },
        weightkg: 65,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Mesprit: {
        types: ['Psychic'],
        bs: { hp: 80, at: 105, df: 105, sa: 105, sd: 105, sp: 80 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    'Mime Jr.': {
        types: ['Psychic'],
        bs: { hp: 20, at: 25, df: 45, sa: 70, sd: 90, sp: 60 },
        weightkg: 13,
        nfe: true,
        abilities: { 0: 'Soundproof' },
    },
    Mismagius: {
        types: ['Ghost'],
        bs: { hp: 60, at: 60, df: 60, sa: 105, sd: 105, sp: 105 },
        weightkg: 4.4,
        abilities: { 0: 'Levitate' },
    },
    Monferno: {
        types: ['Fire', 'Fighting'],
        bs: { hp: 64, at: 78, df: 52, sa: 78, sd: 52, sp: 81 },
        weightkg: 22,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Monohm: {
        types: ['Electric'],
        bs: { hp: 53, at: 40, df: 58, sa: 67, sd: 55, sp: 55 },
        weightkg: 4.1,
        nfe: true,
        abilities: { 0: 'Shield Dust' },
    },
    Mothim: {
        types: ['Bug', 'Flying'],
        bs: { hp: 70, at: 94, df: 50, sa: 94, sd: 50, sp: 66 },
        weightkg: 23.3,
        gender: 'M',
        abilities: { 0: 'Swarm' },
    },
    Munchlax: {
        types: ['Normal'],
        bs: { hp: 135, at: 85, df: 40, sa: 40, sd: 85, sp: 5 },
        weightkg: 105,
        nfe: true,
        abilities: { 0: 'Pickup' },
    },
    Nohface: {
        types: ['Ghost'],
        bs: { hp: 50, at: 73, df: 50, sa: 30, sd: 50, sp: 80 },
        weightkg: 5.9,
        nfe: true,
        abilities: { 0: 'Frisk' },
    },
    Pachirisu: {
        types: ['Electric'],
        bs: { hp: 60, at: 45, df: 70, sa: 45, sd: 90, sp: 95 },
        weightkg: 3.9,
        abilities: { 0: 'Run Away' },
    },
    Palkia: {
        types: ['Water', 'Dragon'],
        bs: { hp: 90, at: 120, df: 100, sa: 150, sd: 120, sp: 100 },
        weightkg: 336,
        gender: 'N',
        abilities: { 0: 'Pressure' },
    },
    Phione: {
        types: ['Water'],
        bs: { hp: 80, at: 80, df: 80, sa: 80, sd: 80, sp: 80 },
        weightkg: 3.1,
        gender: 'N',
        abilities: { 0: 'Hydration' },
    },
    'Pichu-Spiky-eared': {
        types: ['Electric'],
        bs: { hp: 20, at: 40, df: 15, sa: 35, sd: 35, sp: 60 },
        weightkg: 2,
        abilities: { 0: 'Static' },
        baseSpecies: 'Pichu',
    },
    Piplup: {
        types: ['Water'],
        bs: { hp: 53, at: 51, df: 53, sa: 61, sd: 56, sp: 40 },
        weightkg: 5.2,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    'Porygon-Z': {
        types: ['Normal'],
        bs: { hp: 85, at: 80, df: 70, sa: 135, sd: 75, sp: 90 },
        weightkg: 34,
        gender: 'N',
        abilities: { 0: 'Adaptability' },
    },
    Prinplup: {
        types: ['Water'],
        bs: { hp: 64, at: 66, df: 68, sa: 81, sd: 76, sp: 50 },
        weightkg: 23,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Privatyke: {
        types: ['Water', 'Fighting'],
        bs: { hp: 65, at: 75, df: 65, sa: 40, sd: 60, sp: 45 },
        weightkg: 35,
        nfe: true,
        abilities: { 0: 'Unaware' },
    },
    Probopass: {
        types: ['Rock', 'Steel'],
        bs: { hp: 60, at: 55, df: 145, sa: 75, sd: 150, sp: 40 },
        weightkg: 340,
        abilities: { 0: 'Sturdy' },
    },
    Protowatt: {
        types: ['Electric', 'Water'],
        bs: { hp: 51, at: 44, df: 33, sa: 43, sd: 34, sp: 65 },
        weightkg: 0.1,
        nfe: true,
        abilities: { 0: 'Trace' },
    },
    Purugly: {
        types: ['Normal'],
        bs: { hp: 71, at: 82, df: 64, sa: 64, sd: 59, sp: 112 },
        weightkg: 43.8,
        abilities: { 0: 'Thick Fat' },
    },
    Pyroak: {
        types: ['Fire', 'Grass'],
        bs: { hp: 120, at: 70, df: 105, sa: 95, sd: 90, sp: 60 },
        weightkg: 168,
        abilities: { 0: 'Rock Head' },
    },
    Rampardos: {
        types: ['Rock'],
        bs: { hp: 97, at: 165, df: 60, sa: 65, sd: 50, sp: 58 },
        weightkg: 102.5,
        abilities: { 0: 'Mold Breaker' },
    },
    Rebble: {
        types: ['Rock'],
        bs: { hp: 45, at: 25, df: 65, sa: 75, sd: 55, sp: 80 },
        weightkg: 7,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Regigigas: {
        types: ['Normal'],
        bs: { hp: 110, at: 160, df: 110, sa: 80, sd: 110, sp: 100 },
        weightkg: 420,
        gender: 'N',
        abilities: { 0: 'Slow Start' },
    },
    Revenankh: {
        types: ['Ghost', 'Fighting'],
        bs: { hp: 90, at: 105, df: 90, sa: 65, sd: 110, sp: 65 },
        weightkg: 44,
        abilities: { 0: 'Air Lock' },
    },
    Rhyperior: {
        types: ['Ground', 'Rock'],
        bs: { hp: 115, at: 140, df: 130, sa: 55, sd: 55, sp: 40 },
        weightkg: 282.8,
        abilities: { 0: 'Lightning Rod' },
    },
    Riolu: {
        types: ['Fighting'],
        bs: { hp: 40, at: 70, df: 40, sa: 35, sd: 40, sp: 60 },
        weightkg: 20.2,
        nfe: true,
        abilities: { 0: 'Steadfast' },
    },
    Roserade: {
        types: ['Grass', 'Poison'],
        bs: { hp: 60, at: 70, df: 55, sa: 125, sd: 105, sp: 90 },
        weightkg: 14.5,
        abilities: { 0: 'Natural Cure' },
    },
    Rotom: {
        types: ['Electric', 'Ghost'],
        bs: { hp: 50, at: 50, df: 77, sa: 95, sd: 77, sp: 91 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
        otherFormes: ['Rotom-Fan', 'Rotom-Frost', 'Rotom-Heat', 'Rotom-Mow', 'Rotom-Wash'],
    },
    'Rotom-Mow': {
        types: ['Electric', 'Ghost'],
        bs: { hp: 50, at: 65, df: 107, sa: 105, sd: 107, sp: 86 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Rotom',
    },
    'Rotom-Frost': {
        types: ['Electric', 'Ghost'],
        bs: { hp: 50, at: 65, df: 107, sa: 105, sd: 107, sp: 86 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Rotom',
    },
    'Rotom-Heat': {
        types: ['Electric', 'Ghost'],
        bs: { hp: 50, at: 65, df: 107, sa: 105, sd: 107, sp: 86 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Rotom',
    },
    'Rotom-Fan': {
        types: ['Electric', 'Ghost'],
        bs: { hp: 50, at: 65, df: 107, sa: 105, sd: 107, sp: 86 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Rotom',
    },
    'Rotom-Wash': {
        types: ['Electric', 'Ghost'],
        bs: { hp: 50, at: 65, df: 107, sa: 105, sd: 107, sp: 86 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Rotom',
    },
    Shaymin: {
        types: ['Grass'],
        bs: { hp: 100, at: 100, df: 100, sa: 100, sd: 100, sp: 100 },
        weightkg: 2.1,
        gender: 'N',
        abilities: { 0: 'Natural Cure' },
        otherFormes: ['Shaymin-Sky'],
    },
    'Shaymin-Sky': {
        types: ['Grass', 'Flying'],
        bs: { hp: 100, at: 103, df: 75, sa: 120, sd: 75, sp: 127 },
        weightkg: 5.2,
        gender: 'N',
        abilities: { 0: 'Serene Grace' },
        baseSpecies: 'Shaymin',
    },
    Shellos: {
        types: ['Water'],
        bs: { hp: 76, at: 48, df: 48, sa: 57, sd: 62, sp: 34 },
        weightkg: 6.3,
        nfe: true,
        abilities: { 0: 'Sticky Hold' },
    },
    Shieldon: {
        types: ['Rock', 'Steel'],
        bs: { hp: 30, at: 42, df: 118, sa: 42, sd: 88, sp: 30 },
        weightkg: 57,
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Shinx: {
        types: ['Electric'],
        bs: { hp: 45, at: 65, df: 34, sa: 40, sd: 34, sp: 45 },
        weightkg: 9.5,
        nfe: true,
        abilities: { 0: 'Rivalry' },
    },
    Skorupi: {
        types: ['Poison', 'Bug'],
        bs: { hp: 40, at: 50, df: 90, sa: 30, sd: 55, sp: 65 },
        weightkg: 12,
        nfe: true,
        abilities: { 0: 'Battle Armor' },
    },
    Skuntank: {
        types: ['Poison', 'Dark'],
        bs: { hp: 103, at: 93, df: 67, sa: 71, sd: 61, sp: 84 },
        weightkg: 38,
        abilities: { 0: 'Stench' },
    },
    Snover: {
        types: ['Grass', 'Ice'],
        bs: { hp: 60, at: 62, df: 50, sa: 62, sd: 60, sp: 40 },
        weightkg: 50.5,
        nfe: true,
        abilities: { 0: 'Snow Warning' },
    },
    Spiritomb: {
        types: ['Ghost', 'Dark'],
        bs: { hp: 50, at: 92, df: 108, sa: 92, sd: 108, sp: 35 },
        weightkg: 108,
        abilities: { 0: 'Pressure' },
    },
    Staraptor: {
        types: ['Normal', 'Flying'],
        bs: { hp: 85, at: 120, df: 70, sa: 50, sd: 50, sp: 100 },
        weightkg: 24.9,
        abilities: { 0: 'Intimidate' },
    },
    Staravia: {
        types: ['Normal', 'Flying'],
        bs: { hp: 55, at: 75, df: 50, sa: 40, sd: 40, sp: 80 },
        weightkg: 15.5,
        nfe: true,
        abilities: { 0: 'Intimidate' },
    },
    Starly: {
        types: ['Normal', 'Flying'],
        bs: { hp: 40, at: 55, df: 30, sa: 30, sd: 30, sp: 60 },
        weightkg: 2,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Stratagem: {
        types: ['Rock'],
        bs: { hp: 90, at: 60, df: 65, sa: 120, sd: 70, sp: 130 },
        weightkg: 45,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Stunky: {
        types: ['Poison', 'Dark'],
        bs: { hp: 63, at: 63, df: 47, sa: 41, sd: 41, sp: 74 },
        weightkg: 19.2,
        nfe: true,
        abilities: { 0: 'Stench' },
    },
    Syclant: {
        types: ['Ice', 'Bug'],
        bs: { hp: 70, at: 116, df: 70, sa: 114, sd: 64, sp: 121 },
        weightkg: 52,
        abilities: { 0: 'Compound Eyes' },
    },
    Syclar: {
        types: ['Ice', 'Bug'],
        bs: { hp: 40, at: 76, df: 45, sa: 74, sd: 39, sp: 91 },
        weightkg: 4,
        nfe: true,
        abilities: { 0: 'Compound Eyes' },
    },
    Tactite: {
        types: ['Rock'],
        bs: { hp: 70, at: 40, df: 65, sa: 100, sd: 65, sp: 95 },
        weightkg: 16,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Tangrowth: {
        types: ['Grass'],
        bs: { hp: 100, at: 100, df: 125, sa: 110, sd: 50, sp: 50 },
        weightkg: 128.6,
        abilities: { 0: 'Chlorophyll' },
    },
    Togekiss: {
        types: ['Normal', 'Flying'],
        bs: { hp: 85, at: 50, df: 95, sa: 120, sd: 115, sp: 80 },
        weightkg: 38,
        abilities: { 0: 'Hustle' },
    },
    Torterra: {
        types: ['Grass', 'Ground'],
        bs: { hp: 95, at: 109, df: 105, sa: 75, sd: 85, sp: 56 },
        weightkg: 310,
        abilities: { 0: 'Overgrow' },
    },
    Toxicroak: {
        types: ['Poison', 'Fighting'],
        bs: { hp: 83, at: 106, df: 65, sa: 86, sd: 65, sp: 85 },
        weightkg: 44.4,
        abilities: { 0: 'Anticipation' },
    },
    Turtwig: {
        types: ['Grass'],
        bs: { hp: 55, at: 68, df: 64, sa: 45, sd: 55, sp: 31 },
        weightkg: 10.2,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Uxie: {
        types: ['Psychic'],
        bs: { hp: 75, at: 75, df: 130, sa: 75, sd: 130, sp: 95 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Vespiquen: {
        types: ['Bug', 'Flying'],
        bs: { hp: 70, at: 80, df: 102, sa: 80, sd: 102, sp: 40 },
        weightkg: 38.5,
        gender: 'F',
        abilities: { 0: 'Pressure' },
    },
    Voodoll: {
        types: ['Normal', 'Dark'],
        bs: { hp: 55, at: 40, df: 55, sa: 75, sd: 50, sp: 70 },
        weightkg: 25,
        nfe: true,
        abilities: { 0: 'Volt Absorb' },
    },
    Voodoom: {
        types: ['Fighting', 'Dark'],
        bs: { hp: 90, at: 85, df: 80, sa: 105, sd: 80, sp: 110 },
        weightkg: 75.5,
        abilities: { 0: 'Volt Absorb' },
    },
    Weavile: {
        types: ['Dark', 'Ice'],
        bs: { hp: 70, at: 120, df: 65, sa: 45, sd: 85, sp: 125 },
        weightkg: 34,
        abilities: { 0: 'Pressure' },
    },
    Wormadam: {
        types: ['Bug', 'Grass'],
        bs: { hp: 60, at: 59, df: 85, sa: 79, sd: 105, sp: 36 },
        weightkg: 6.5,
        gender: 'F',
        abilities: { 0: 'Anticipation' },
        otherFormes: ['Wormadam-Sandy', 'Wormadam-Trash'],
    },
    'Wormadam-Sandy': {
        types: ['Bug', 'Ground'],
        bs: { hp: 60, at: 79, df: 105, sa: 59, sd: 85, sp: 36 },
        weightkg: 6.5,
        gender: 'F',
        abilities: { 0: 'Anticipation' },
        baseSpecies: 'Wormadam',
    },
    'Wormadam-Trash': {
        types: ['Bug', 'Steel'],
        bs: { hp: 60, at: 69, df: 95, sa: 69, sd: 95, sp: 36 },
        weightkg: 6.5,
        gender: 'F',
        abilities: { 0: 'Anticipation' },
        baseSpecies: 'Wormadam',
    },
    Yanmega: {
        types: ['Bug', 'Flying'],
        bs: { hp: 86, at: 76, df: 86, sa: 116, sd: 56, sp: 95 },
        weightkg: 51.5,
        abilities: { 0: 'Speed Boost' },
    },
};
const DPP = (0, util_1.extend)(true, {}, ADV, DPP_PATCH);
const BW_PATCH = {
    'Rotom-Fan': { types: ['Electric', 'Flying'] },
    'Rotom-Frost': { types: ['Electric', 'Ice'] },
    'Rotom-Heat': { types: ['Electric', 'Fire'] },
    'Rotom-Mow': { types: ['Electric', 'Grass'] },
    'Rotom-Wash': { types: ['Electric', 'Water'] },
    Accelgor: {
        types: ['Bug'],
        bs: { hp: 80, at: 70, df: 40, sa: 100, sd: 60, sp: 145 },
        weightkg: 25.3,
        abilities: { 0: 'Hydration' },
    },
    Alomomola: {
        types: ['Water'],
        bs: { hp: 165, at: 75, df: 80, sa: 40, sd: 45, sp: 65 },
        weightkg: 31.6,
        abilities: { 0: 'Healer' },
    },
    Amoonguss: {
        types: ['Grass', 'Poison'],
        bs: { hp: 114, at: 85, df: 70, sa: 85, sd: 80, sp: 30 },
        weightkg: 10.5,
        abilities: { 0: 'Effect Spore' },
    },
    Archen: {
        types: ['Rock', 'Flying'],
        bs: { hp: 55, at: 112, df: 45, sa: 74, sd: 45, sp: 70 },
        weightkg: 9.5,
        nfe: true,
        abilities: { 0: 'Defeatist' },
    },
    Archeops: {
        types: ['Rock', 'Flying'],
        bs: { hp: 75, at: 140, df: 65, sa: 112, sd: 65, sp: 110 },
        weightkg: 32,
        abilities: { 0: 'Defeatist' },
    },
    Argalis: {
        types: ['Bug', 'Psychic'],
        bs: { hp: 60, at: 90, df: 89, sa: 87, sd: 40, sp: 54 },
        weightkg: 341.4,
        nfe: true,
        abilities: { 0: 'Shed Skin' },
    },
    Audino: {
        types: ['Normal'],
        bs: { hp: 103, at: 60, df: 86, sa: 60, sd: 86, sp: 50 },
        weightkg: 31,
        abilities: { 0: 'Healer' },
    },
    Aurumoth: {
        types: ['Bug', 'Psychic'],
        bs: { hp: 110, at: 120, df: 99, sa: 117, sd: 60, sp: 94 },
        weightkg: 193,
        abilities: { 0: 'Weak Armor' },
    },
    Axew: {
        types: ['Dragon'],
        bs: { hp: 46, at: 87, df: 60, sa: 30, sd: 40, sp: 57 },
        weightkg: 18,
        nfe: true,
        abilities: { 0: 'Rivalry' },
    },
    Basculin: {
        types: ['Water'],
        bs: { hp: 70, at: 92, df: 65, sa: 80, sd: 55, sp: 98 },
        weightkg: 18,
        abilities: { 0: 'Reckless' },
        otherFormes: ['Basculin-Blue-Striped'],
    },
    'Basculin-Blue-Striped': {
        types: ['Water'],
        bs: { hp: 70, at: 92, df: 65, sa: 80, sd: 55, sp: 98 },
        weightkg: 18,
        abilities: { 0: 'Rock Head' },
        baseSpecies: 'Basculin',
    },
    Beartic: {
        types: ['Ice'],
        bs: { hp: 95, at: 110, df: 80, sa: 70, sd: 80, sp: 50 },
        weightkg: 260,
        abilities: { 0: 'Snow Cloak' },
    },
    Beheeyem: {
        types: ['Psychic'],
        bs: { hp: 75, at: 75, df: 75, sa: 125, sd: 95, sp: 40 },
        weightkg: 34.5,
        abilities: { 0: 'Telepathy' },
    },
    Bisharp: {
        types: ['Dark', 'Steel'],
        bs: { hp: 65, at: 125, df: 100, sa: 60, sd: 70, sp: 70 },
        weightkg: 70,
        abilities: { 0: 'Defiant' },
    },
    Blitzle: {
        types: ['Electric'],
        bs: { hp: 45, at: 60, df: 32, sa: 50, sd: 32, sp: 76 },
        weightkg: 29.8,
        nfe: true,
        abilities: { 0: 'Lightning Rod' },
    },
    Boldore: {
        types: ['Rock'],
        bs: { hp: 70, at: 105, df: 105, sa: 50, sd: 40, sp: 20 },
        weightkg: 102,
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Bouffalant: {
        types: ['Normal'],
        bs: { hp: 95, at: 110, df: 95, sa: 40, sd: 95, sp: 55 },
        weightkg: 94.6,
        abilities: { 0: 'Reckless' },
    },
    Brattler: {
        types: ['Dark', 'Grass'],
        bs: { hp: 80, at: 70, df: 40, sa: 20, sd: 90, sp: 30 },
        weightkg: 11.5,
        nfe: true,
        abilities: { 0: 'Harvest' },
    },
    Braviary: {
        types: ['Normal', 'Flying'],
        bs: { hp: 100, at: 123, df: 75, sa: 57, sd: 75, sp: 80 },
        weightkg: 41,
        gender: 'M',
        abilities: { 0: 'Keen Eye' },
    },
    Carracosta: {
        types: ['Water', 'Rock'],
        bs: { hp: 74, at: 108, df: 133, sa: 83, sd: 65, sp: 32 },
        weightkg: 81,
        abilities: { 0: 'Solid Rock' },
    },
    Cawdet: {
        types: ['Steel', 'Flying'],
        bs: { hp: 35, at: 72, df: 85, sa: 40, sd: 55, sp: 88 },
        weightkg: 25,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Cawmodore: {
        types: ['Steel', 'Flying'],
        bs: { hp: 50, at: 92, df: 130, sa: 65, sd: 75, sp: 118 },
        weightkg: 37,
        abilities: { 0: 'Intimidate' },
    },
    Chandelure: {
        types: ['Ghost', 'Fire'],
        bs: { hp: 60, at: 55, df: 90, sa: 145, sd: 90, sp: 80 },
        weightkg: 34.3,
        abilities: { 0: 'Flash Fire' },
    },
    Cinccino: {
        types: ['Normal'],
        bs: { hp: 75, at: 95, df: 60, sa: 65, sd: 60, sp: 115 },
        weightkg: 7.5,
        abilities: { 0: 'Cute Charm' },
    },
    Cobalion: {
        types: ['Steel', 'Fighting'],
        bs: { hp: 91, at: 90, df: 129, sa: 90, sd: 72, sp: 108 },
        weightkg: 250,
        gender: 'N',
        abilities: { 0: 'Justified' },
    },
    Cofagrigus: {
        types: ['Ghost'],
        bs: { hp: 58, at: 50, df: 145, sa: 95, sd: 105, sp: 30 },
        weightkg: 76.5,
        abilities: { 0: 'Mummy' },
    },
    Conkeldurr: {
        types: ['Fighting'],
        bs: { hp: 105, at: 140, df: 95, sa: 55, sd: 65, sp: 45 },
        weightkg: 87,
        abilities: { 0: 'Guts' },
    },
    Cottonee: {
        types: ['Grass'],
        bs: { hp: 40, at: 27, df: 60, sa: 37, sd: 50, sp: 66 },
        weightkg: 0.6,
        nfe: true,
        abilities: { 0: 'Prankster' },
    },
    Crustle: {
        types: ['Bug', 'Rock'],
        bs: { hp: 70, at: 95, df: 125, sa: 65, sd: 75, sp: 45 },
        weightkg: 200,
        abilities: { 0: 'Sturdy' },
    },
    Cryogonal: {
        types: ['Ice'],
        bs: { hp: 70, at: 50, df: 30, sa: 95, sd: 135, sp: 105 },
        weightkg: 148,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    Cubchoo: {
        types: ['Ice'],
        bs: { hp: 55, at: 70, df: 40, sa: 60, sd: 40, sp: 40 },
        weightkg: 8.5,
        nfe: true,
        abilities: { 0: 'Snow Cloak' },
    },
    Cupra: {
        types: ['Bug', 'Psychic'],
        bs: { hp: 50, at: 60, df: 49, sa: 67, sd: 30, sp: 44 },
        weightkg: 4.8,
        nfe: true,
        abilities: { 0: 'Shield Dust' },
    },
    Darmanitan: {
        types: ['Fire'],
        bs: { hp: 105, at: 140, df: 55, sa: 30, sd: 55, sp: 95 },
        weightkg: 92.9,
        abilities: { 0: 'Sheer Force' },
        otherFormes: ['Darmanitan-Zen'],
    },
    'Darmanitan-Zen': {
        types: ['Fire', 'Psychic'],
        bs: { hp: 105, at: 30, df: 105, sa: 140, sd: 105, sp: 55 },
        weightkg: 92.9,
        baseSpecies: 'Darmanitan',
        abilities: { 0: 'Zen Mode' },
    },
    Darumaka: {
        types: ['Fire'],
        bs: { hp: 70, at: 90, df: 45, sa: 15, sd: 45, sp: 50 },
        weightkg: 37.5,
        nfe: true,
        abilities: { 0: 'Hustle' },
    },
    Deerling: {
        types: ['Normal', 'Grass'],
        bs: { hp: 60, at: 60, df: 50, sa: 40, sd: 50, sp: 75 },
        weightkg: 19.5,
        nfe: true,
        abilities: { 0: 'Chlorophyll' },
    },
    Deino: {
        types: ['Dark', 'Dragon'],
        bs: { hp: 52, at: 65, df: 50, sa: 45, sd: 50, sp: 38 },
        weightkg: 17.3,
        nfe: true,
        abilities: { 0: 'Hustle' },
    },
    Dewott: {
        types: ['Water'],
        bs: { hp: 75, at: 75, df: 60, sa: 83, sd: 60, sp: 60 },
        weightkg: 24.5,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Drilbur: {
        types: ['Ground'],
        bs: { hp: 60, at: 85, df: 40, sa: 30, sd: 45, sp: 68 },
        weightkg: 8.5,
        nfe: true,
        abilities: { 0: 'Sand Rush' },
    },
    Druddigon: {
        types: ['Dragon'],
        bs: { hp: 77, at: 120, df: 90, sa: 60, sd: 90, sp: 48 },
        weightkg: 139,
        abilities: { 0: 'Rough Skin' },
    },
    Ducklett: {
        types: ['Water', 'Flying'],
        bs: { hp: 62, at: 44, df: 50, sa: 44, sd: 50, sp: 55 },
        weightkg: 5.5,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Duosion: {
        types: ['Psychic'],
        bs: { hp: 65, at: 40, df: 50, sa: 125, sd: 60, sp: 30 },
        weightkg: 8,
        nfe: true,
        abilities: { 0: 'Overcoat' },
    },
    Durant: {
        types: ['Bug', 'Steel'],
        bs: { hp: 58, at: 109, df: 112, sa: 48, sd: 48, sp: 109 },
        weightkg: 33,
        abilities: { 0: 'Swarm' },
    },
    Dwebble: {
        types: ['Bug', 'Rock'],
        bs: { hp: 50, at: 65, df: 85, sa: 35, sd: 35, sp: 55 },
        weightkg: 14.5,
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Eelektrik: {
        types: ['Electric'],
        bs: { hp: 65, at: 85, df: 70, sa: 75, sd: 70, sp: 40 },
        weightkg: 22,
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Eelektross: {
        types: ['Electric'],
        bs: { hp: 85, at: 115, df: 80, sa: 105, sd: 80, sp: 50 },
        weightkg: 80.5,
        abilities: { 0: 'Levitate' },
    },
    Elgyem: {
        types: ['Psychic'],
        bs: { hp: 55, at: 55, df: 55, sa: 85, sd: 55, sp: 30 },
        weightkg: 9,
        nfe: true,
        abilities: { 0: 'Telepathy' },
    },
    Emboar: {
        types: ['Fire', 'Fighting'],
        bs: { hp: 110, at: 123, df: 65, sa: 100, sd: 65, sp: 65 },
        weightkg: 150,
        abilities: { 0: 'Blaze' },
    },
    Emolga: {
        types: ['Electric', 'Flying'],
        bs: { hp: 55, at: 75, df: 60, sa: 75, sd: 60, sp: 103 },
        weightkg: 5,
        abilities: { 0: 'Static' },
    },
    Escavalier: {
        types: ['Bug', 'Steel'],
        bs: { hp: 70, at: 135, df: 105, sa: 60, sd: 105, sp: 20 },
        weightkg: 33,
        abilities: { 0: 'Swarm' },
    },
    Excadrill: {
        types: ['Ground', 'Steel'],
        bs: { hp: 110, at: 135, df: 60, sa: 50, sd: 65, sp: 88 },
        weightkg: 40.4,
        abilities: { 0: 'Sand Rush' },
    },
    Ferroseed: {
        types: ['Grass', 'Steel'],
        bs: { hp: 44, at: 50, df: 91, sa: 24, sd: 86, sp: 10 },
        weightkg: 18.8,
        nfe: true,
        abilities: { 0: 'Iron Barbs' },
    },
    Ferrothorn: {
        types: ['Grass', 'Steel'],
        bs: { hp: 74, at: 94, df: 131, sa: 54, sd: 116, sp: 20 },
        weightkg: 110,
        abilities: { 0: 'Iron Barbs' },
    },
    Foongus: {
        types: ['Grass', 'Poison'],
        bs: { hp: 69, at: 55, df: 45, sa: 55, sd: 55, sp: 15 },
        weightkg: 1,
        nfe: true,
        abilities: { 0: 'Effect Spore' },
    },
    Fraxure: {
        types: ['Dragon'],
        bs: { hp: 66, at: 117, df: 70, sa: 40, sd: 50, sp: 67 },
        weightkg: 36,
        nfe: true,
        abilities: { 0: 'Rivalry' },
    },
    Frillish: {
        types: ['Water', 'Ghost'],
        bs: { hp: 55, at: 40, df: 50, sa: 65, sd: 85, sp: 40 },
        weightkg: 33,
        nfe: true,
        abilities: { 0: 'Water Absorb' },
    },
    Galvantula: {
        types: ['Bug', 'Electric'],
        bs: { hp: 70, at: 77, df: 60, sa: 97, sd: 60, sp: 108 },
        weightkg: 14.3,
        abilities: { 0: 'Compound Eyes' },
    },
    Garbodor: {
        types: ['Poison'],
        bs: { hp: 80, at: 95, df: 82, sa: 60, sd: 82, sp: 75 },
        weightkg: 107.3,
        abilities: { 0: 'Stench' },
    },
    Genesect: {
        types: ['Bug', 'Steel'],
        bs: { hp: 71, at: 120, df: 95, sa: 120, sd: 95, sp: 99 },
        weightkg: 82.5,
        gender: 'N',
        abilities: { 0: 'Download' },
        otherFormes: ['Genesect-Burn', 'Genesect-Chill', 'Genesect-Douse', 'Genesect-Shock'],
    },
    'Genesect-Burn': {
        types: ['Bug', 'Steel'],
        bs: { hp: 71, at: 120, df: 95, sa: 120, sd: 95, sp: 99 },
        weightkg: 82.5,
        gender: 'N',
        abilities: { 0: 'Download' },
        baseSpecies: 'Genesect',
    },
    'Genesect-Chill': {
        types: ['Bug', 'Steel'],
        bs: { hp: 71, at: 120, df: 95, sa: 120, sd: 95, sp: 99 },
        weightkg: 82.5,
        gender: 'N',
        abilities: { 0: 'Download' },
        baseSpecies: 'Genesect',
    },
    'Genesect-Douse': {
        types: ['Bug', 'Steel'],
        bs: { hp: 71, at: 120, df: 95, sa: 120, sd: 95, sp: 99 },
        weightkg: 82.5,
        gender: 'N',
        abilities: { 0: 'Download' },
        baseSpecies: 'Genesect',
    },
    'Genesect-Shock': {
        types: ['Bug', 'Steel'],
        bs: { hp: 71, at: 120, df: 95, sa: 120, sd: 95, sp: 99 },
        weightkg: 82.5,
        gender: 'N',
        abilities: { 0: 'Download' },
        baseSpecies: 'Genesect',
    },
    Gigalith: {
        types: ['Rock'],
        bs: { hp: 85, at: 135, df: 130, sa: 60, sd: 70, sp: 25 },
        weightkg: 260,
        abilities: { 0: 'Sturdy' },
    },
    Golett: {
        types: ['Ground', 'Ghost'],
        bs: { hp: 59, at: 74, df: 50, sa: 35, sd: 50, sp: 35 },
        weightkg: 92,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Iron Fist' },
    },
    Golurk: {
        types: ['Ground', 'Ghost'],
        bs: { hp: 89, at: 124, df: 80, sa: 55, sd: 80, sp: 55 },
        weightkg: 330,
        gender: 'N',
        abilities: { 0: 'Iron Fist' },
    },
    Gothita: {
        types: ['Psychic'],
        bs: { hp: 45, at: 30, df: 50, sa: 55, sd: 65, sp: 45 },
        weightkg: 5.8,
        nfe: true,
        abilities: { 0: 'Frisk' },
    },
    Gothitelle: {
        types: ['Psychic'],
        bs: { hp: 70, at: 55, df: 95, sa: 95, sd: 110, sp: 65 },
        weightkg: 44,
        abilities: { 0: 'Frisk' },
    },
    Gothorita: {
        types: ['Psychic'],
        bs: { hp: 60, at: 45, df: 70, sa: 75, sd: 85, sp: 55 },
        weightkg: 18,
        nfe: true,
        abilities: { 0: 'Frisk' },
    },
    Gurdurr: {
        types: ['Fighting'],
        bs: { hp: 85, at: 105, df: 85, sa: 40, sd: 50, sp: 40 },
        weightkg: 40,
        nfe: true,
        abilities: { 0: 'Guts' },
    },
    Haxorus: {
        types: ['Dragon'],
        bs: { hp: 76, at: 147, df: 90, sa: 60, sd: 70, sp: 97 },
        weightkg: 105.5,
        abilities: { 0: 'Rivalry' },
    },
    Heatmor: {
        types: ['Fire'],
        bs: { hp: 85, at: 97, df: 66, sa: 105, sd: 66, sp: 65 },
        weightkg: 58,
        abilities: { 0: 'Gluttony' },
    },
    Herdier: {
        types: ['Normal'],
        bs: { hp: 65, at: 80, df: 65, sa: 35, sd: 65, sp: 60 },
        weightkg: 14.7,
        nfe: true,
        abilities: { 0: 'Intimidate' },
    },
    Hydreigon: {
        types: ['Dark', 'Dragon'],
        bs: { hp: 92, at: 105, df: 90, sa: 125, sd: 90, sp: 98 },
        weightkg: 160,
        abilities: { 0: 'Levitate' },
    },
    Jellicent: {
        types: ['Water', 'Ghost'],
        bs: { hp: 100, at: 60, df: 70, sa: 85, sd: 105, sp: 60 },
        weightkg: 135,
        abilities: { 0: 'Water Absorb' },
    },
    Joltik: {
        types: ['Bug', 'Electric'],
        bs: { hp: 50, at: 47, df: 50, sa: 57, sd: 50, sp: 65 },
        weightkg: 0.6,
        nfe: true,
        abilities: { 0: 'Compound Eyes' },
    },
    Karrablast: {
        types: ['Bug'],
        bs: { hp: 50, at: 75, df: 45, sa: 40, sd: 45, sp: 60 },
        weightkg: 5.9,
        nfe: true,
        abilities: { 0: 'Swarm' },
    },
    Keldeo: {
        types: ['Water', 'Fighting'],
        bs: { hp: 91, at: 72, df: 90, sa: 129, sd: 90, sp: 108 },
        weightkg: 48.5,
        gender: 'N',
        abilities: { 0: 'Justified' },
        otherFormes: ['Keldeo-Resolute'],
    },
    'Keldeo-Resolute': {
        types: ['Water', 'Fighting'],
        bs: { hp: 91, at: 72, df: 90, sa: 129, sd: 90, sp: 108 },
        weightkg: 48.5,
        gender: 'N',
        abilities: { 0: 'Justified' },
        baseSpecies: 'Keldeo',
    },
    Klang: {
        types: ['Steel'],
        bs: { hp: 60, at: 80, df: 95, sa: 70, sd: 85, sp: 50 },
        weightkg: 51,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Plus' },
    },
    Klink: {
        types: ['Steel'],
        bs: { hp: 40, at: 55, df: 70, sa: 45, sd: 60, sp: 30 },
        weightkg: 21,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Plus' },
    },
    Klinklang: {
        types: ['Steel'],
        bs: { hp: 60, at: 100, df: 115, sa: 70, sd: 85, sp: 90 },
        weightkg: 81,
        gender: 'N',
        abilities: { 0: 'Plus' },
    },
    Krokorok: {
        types: ['Ground', 'Dark'],
        bs: { hp: 60, at: 82, df: 45, sa: 45, sd: 45, sp: 74 },
        weightkg: 33.4,
        nfe: true,
        abilities: { 0: 'Intimidate' },
    },
    Krookodile: {
        types: ['Ground', 'Dark'],
        bs: { hp: 95, at: 117, df: 70, sa: 65, sd: 70, sp: 92 },
        weightkg: 96.3,
        abilities: { 0: 'Intimidate' },
    },
    Kyurem: {
        types: ['Dragon', 'Ice'],
        bs: { hp: 125, at: 130, df: 90, sa: 130, sd: 90, sp: 95 },
        weightkg: 325,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        otherFormes: ['Kyurem-Black', 'Kyurem-White'],
    },
    'Kyurem-Black': {
        types: ['Dragon', 'Ice'],
        bs: { hp: 125, at: 170, df: 100, sa: 120, sd: 90, sp: 95 },
        weightkg: 325,
        gender: 'N',
        abilities: { 0: 'Teravolt' },
        baseSpecies: 'Kyurem',
    },
    'Kyurem-White': {
        types: ['Dragon', 'Ice'],
        bs: { hp: 125, at: 120, df: 90, sa: 170, sd: 100, sp: 95 },
        weightkg: 325,
        gender: 'N',
        abilities: { 0: 'Turboblaze' },
        baseSpecies: 'Kyurem',
    },
    Lampent: {
        types: ['Ghost', 'Fire'],
        bs: { hp: 60, at: 40, df: 60, sa: 95, sd: 60, sp: 55 },
        weightkg: 13,
        nfe: true,
        abilities: { 0: 'Flash Fire' },
    },
    Landorus: {
        types: ['Ground', 'Flying'],
        bs: { hp: 89, at: 125, df: 90, sa: 115, sd: 80, sp: 101 },
        weightkg: 68,
        gender: 'M',
        abilities: { 0: 'Sand Force' },
        otherFormes: ['Landorus-Therian'],
    },
    'Landorus-Therian': {
        types: ['Ground', 'Flying'],
        bs: { hp: 89, at: 145, df: 90, sa: 105, sd: 80, sp: 91 },
        weightkg: 68,
        gender: 'M',
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Landorus',
    },
    Larvesta: {
        types: ['Bug', 'Fire'],
        bs: { hp: 55, at: 85, df: 55, sa: 50, sd: 55, sp: 60 },
        weightkg: 28.8,
        nfe: true,
        abilities: { 0: 'Flame Body' },
    },
    Leavanny: {
        types: ['Bug', 'Grass'],
        bs: { hp: 75, at: 103, df: 80, sa: 70, sd: 70, sp: 92 },
        weightkg: 20.5,
        abilities: { 0: 'Swarm' },
    },
    Liepard: {
        types: ['Dark'],
        bs: { hp: 64, at: 88, df: 50, sa: 88, sd: 50, sp: 106 },
        weightkg: 37.5,
        abilities: { 0: 'Limber' },
    },
    Lilligant: {
        types: ['Grass'],
        bs: { hp: 70, at: 60, df: 75, sa: 110, sd: 75, sp: 90 },
        weightkg: 16.3,
        gender: 'F',
        abilities: { 0: 'Chlorophyll' },
    },
    Lillipup: {
        types: ['Normal'],
        bs: { hp: 45, at: 60, df: 45, sa: 25, sd: 45, sp: 55 },
        weightkg: 4.1,
        nfe: true,
        abilities: { 0: 'Vital Spirit' },
    },
    Litwick: {
        types: ['Ghost', 'Fire'],
        bs: { hp: 50, at: 30, df: 55, sa: 65, sd: 55, sp: 20 },
        weightkg: 3.1,
        nfe: true,
        abilities: { 0: 'Flash Fire' },
    },
    Malaconda: {
        types: ['Dark', 'Grass'],
        bs: { hp: 115, at: 100, df: 60, sa: 40, sd: 130, sp: 55 },
        weightkg: 108.8,
        abilities: { 0: 'Harvest' },
    },
    Mandibuzz: {
        types: ['Dark', 'Flying'],
        bs: { hp: 110, at: 65, df: 105, sa: 55, sd: 95, sp: 80 },
        weightkg: 39.5,
        gender: 'F',
        abilities: { 0: 'Big Pecks' },
    },
    Maractus: {
        types: ['Grass'],
        bs: { hp: 75, at: 86, df: 67, sa: 106, sd: 67, sp: 60 },
        weightkg: 28,
        abilities: { 0: 'Water Absorb' },
    },
    Meloetta: {
        types: ['Normal', 'Psychic'],
        bs: { hp: 100, at: 77, df: 77, sa: 128, sd: 128, sp: 90 },
        weightkg: 6.5,
        gender: 'N',
        abilities: { 0: 'Serene Grace' },
        otherFormes: ['Meloetta-Pirouette'],
    },
    'Meloetta-Pirouette': {
        types: ['Normal', 'Fighting'],
        bs: { hp: 100, at: 128, df: 90, sa: 77, sd: 77, sp: 128 },
        weightkg: 6.5,
        gender: 'N',
        abilities: { 0: 'Serene Grace' },
        baseSpecies: 'Meloetta',
    },
    Mienfoo: {
        types: ['Fighting'],
        bs: { hp: 45, at: 85, df: 50, sa: 55, sd: 50, sp: 65 },
        weightkg: 20,
        nfe: true,
        abilities: { 0: 'Inner Focus' },
    },
    Mienshao: {
        types: ['Fighting'],
        bs: { hp: 65, at: 125, df: 60, sa: 95, sd: 60, sp: 105 },
        weightkg: 35.5,
        abilities: { 0: 'Inner Focus' },
    },
    Minccino: {
        types: ['Normal'],
        bs: { hp: 55, at: 50, df: 40, sa: 40, sd: 40, sp: 75 },
        weightkg: 5.8,
        nfe: true,
        abilities: { 0: 'Cute Charm' },
    },
    Mollux: {
        types: ['Fire', 'Poison'],
        bs: { hp: 95, at: 45, df: 83, sa: 131, sd: 105, sp: 76 },
        weightkg: 41,
        abilities: { 0: 'Dry Skin' },
    },
    Munna: {
        types: ['Psychic'],
        bs: { hp: 76, at: 25, df: 45, sa: 67, sd: 55, sp: 24 },
        weightkg: 23.3,
        nfe: true,
        abilities: { 0: 'Forewarn' },
    },
    Musharna: {
        types: ['Psychic'],
        bs: { hp: 116, at: 55, df: 85, sa: 107, sd: 95, sp: 29 },
        weightkg: 60.5,
        abilities: { 0: 'Forewarn' },
    },
    Necturine: {
        types: ['Grass', 'Ghost'],
        bs: { hp: 49, at: 55, df: 60, sa: 50, sd: 75, sp: 51 },
        weightkg: 1.8,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Anticipation' },
    },
    Necturna: {
        types: ['Grass', 'Ghost'],
        bs: { hp: 64, at: 120, df: 100, sa: 85, sd: 120, sp: 81 },
        weightkg: 49.6,
        gender: 'F',
        abilities: { 0: 'Forewarn' },
    },
    Oshawott: {
        types: ['Water'],
        bs: { hp: 55, at: 55, df: 45, sa: 63, sd: 45, sp: 45 },
        weightkg: 5.9,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Palpitoad: {
        types: ['Water', 'Ground'],
        bs: { hp: 75, at: 65, df: 55, sa: 65, sd: 55, sp: 69 },
        weightkg: 17,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Panpour: {
        types: ['Water'],
        bs: { hp: 50, at: 53, df: 48, sa: 53, sd: 48, sp: 64 },
        weightkg: 13.5,
        nfe: true,
        abilities: { 0: 'Gluttony' },
    },
    Pansage: {
        types: ['Grass'],
        bs: { hp: 50, at: 53, df: 48, sa: 53, sd: 48, sp: 64 },
        weightkg: 10.5,
        nfe: true,
        abilities: { 0: 'Gluttony' },
    },
    Pansear: {
        types: ['Fire'],
        bs: { hp: 50, at: 53, df: 48, sa: 53, sd: 48, sp: 64 },
        weightkg: 11,
        nfe: true,
        abilities: { 0: 'Gluttony' },
    },
    Patrat: {
        types: ['Normal'],
        bs: { hp: 45, at: 55, df: 39, sa: 35, sd: 39, sp: 42 },
        weightkg: 11.6,
        nfe: true,
        abilities: { 0: 'Run Away' },
    },
    Pawniard: {
        types: ['Dark', 'Steel'],
        bs: { hp: 45, at: 85, df: 70, sa: 40, sd: 40, sp: 60 },
        weightkg: 10.2,
        nfe: true,
        abilities: { 0: 'Defiant' },
    },
    Petilil: {
        types: ['Grass'],
        bs: { hp: 45, at: 35, df: 50, sa: 70, sd: 50, sp: 30 },
        weightkg: 6.6,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Chlorophyll' },
    },
    Pidove: {
        types: ['Normal', 'Flying'],
        bs: { hp: 50, at: 55, df: 50, sa: 36, sd: 30, sp: 43 },
        weightkg: 2.1,
        nfe: true,
        abilities: { 0: 'Big Pecks' },
    },
    Pignite: {
        types: ['Fire', 'Fighting'],
        bs: { hp: 90, at: 93, df: 55, sa: 70, sd: 55, sp: 55 },
        weightkg: 55.5,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Purrloin: {
        types: ['Dark'],
        bs: { hp: 41, at: 50, df: 37, sa: 50, sd: 37, sp: 66 },
        weightkg: 10.1,
        nfe: true,
        abilities: { 0: 'Limber' },
    },
    Reshiram: {
        types: ['Dragon', 'Fire'],
        bs: { hp: 100, at: 120, df: 100, sa: 150, sd: 120, sp: 90 },
        weightkg: 330,
        gender: 'N',
        abilities: { 0: 'Turboblaze' },
    },
    Reuniclus: {
        types: ['Psychic'],
        bs: { hp: 110, at: 65, df: 75, sa: 125, sd: 85, sp: 30 },
        weightkg: 20.1,
        abilities: { 0: 'Overcoat' },
    },
    Roggenrola: {
        types: ['Rock'],
        bs: { hp: 55, at: 75, df: 85, sa: 25, sd: 25, sp: 15 },
        weightkg: 18,
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Rufflet: {
        types: ['Normal', 'Flying'],
        bs: { hp: 70, at: 83, df: 50, sa: 37, sd: 50, sp: 60 },
        weightkg: 10.5,
        gender: 'M',
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Samurott: {
        types: ['Water'],
        bs: { hp: 95, at: 100, df: 85, sa: 108, sd: 70, sp: 70 },
        weightkg: 94.6,
        abilities: { 0: 'Torrent' },
    },
    Sandile: {
        types: ['Ground', 'Dark'],
        bs: { hp: 50, at: 72, df: 35, sa: 35, sd: 35, sp: 65 },
        weightkg: 15.2,
        nfe: true,
        abilities: { 0: 'Intimidate' },
    },
    Sawk: {
        types: ['Fighting'],
        bs: { hp: 75, at: 125, df: 75, sa: 30, sd: 75, sp: 85 },
        weightkg: 51,
        gender: 'M',
        abilities: { 0: 'Sturdy' },
    },
    Sawsbuck: {
        types: ['Normal', 'Grass'],
        bs: { hp: 80, at: 100, df: 70, sa: 60, sd: 70, sp: 95 },
        weightkg: 92.5,
        abilities: { 0: 'Chlorophyll' },
    },
    Scolipede: {
        types: ['Bug', 'Poison'],
        bs: { hp: 60, at: 90, df: 89, sa: 55, sd: 69, sp: 112 },
        weightkg: 200.5,
        abilities: { 0: 'Poison Point' },
    },
    Scrafty: {
        types: ['Dark', 'Fighting'],
        bs: { hp: 65, at: 90, df: 115, sa: 45, sd: 115, sp: 58 },
        weightkg: 30,
        abilities: { 0: 'Shed Skin' },
    },
    Scraggy: {
        types: ['Dark', 'Fighting'],
        bs: { hp: 50, at: 75, df: 70, sa: 35, sd: 70, sp: 48 },
        weightkg: 11.8,
        nfe: true,
        abilities: { 0: 'Shed Skin' },
    },
    Scratchet: {
        types: ['Normal', 'Fighting'],
        bs: { hp: 55, at: 85, df: 80, sa: 20, sd: 70, sp: 40 },
        weightkg: 20,
        nfe: true,
        abilities: { 0: 'Scrappy' },
    },
    Seismitoad: {
        types: ['Water', 'Ground'],
        bs: { hp: 105, at: 85, df: 75, sa: 85, sd: 75, sp: 74 },
        weightkg: 62,
        abilities: { 0: 'Swift Swim' },
    },
    Serperior: {
        types: ['Grass'],
        bs: { hp: 75, at: 75, df: 95, sa: 75, sd: 95, sp: 113 },
        weightkg: 63,
        abilities: { 0: 'Overgrow' },
    },
    Servine: {
        types: ['Grass'],
        bs: { hp: 60, at: 60, df: 75, sa: 60, sd: 75, sp: 83 },
        weightkg: 16,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Sewaddle: {
        types: ['Bug', 'Grass'],
        bs: { hp: 45, at: 53, df: 70, sa: 40, sd: 60, sp: 42 },
        weightkg: 2.5,
        nfe: true,
        abilities: { 0: 'Swarm' },
    },
    Shelmet: {
        types: ['Bug'],
        bs: { hp: 50, at: 40, df: 85, sa: 40, sd: 65, sp: 25 },
        weightkg: 7.7,
        nfe: true,
        abilities: { 0: 'Hydration' },
    },
    Sigilyph: {
        types: ['Psychic', 'Flying'],
        bs: { hp: 72, at: 58, df: 80, sa: 103, sd: 80, sp: 97 },
        weightkg: 14,
        abilities: { 0: 'Wonder Skin' },
    },
    Simipour: {
        types: ['Water'],
        bs: { hp: 75, at: 98, df: 63, sa: 98, sd: 63, sp: 101 },
        weightkg: 29,
        abilities: { 0: 'Gluttony' },
    },
    Simisage: {
        types: ['Grass'],
        bs: { hp: 75, at: 98, df: 63, sa: 98, sd: 63, sp: 101 },
        weightkg: 30.5,
        abilities: { 0: 'Gluttony' },
    },
    Simisear: {
        types: ['Fire'],
        bs: { hp: 75, at: 98, df: 63, sa: 98, sd: 63, sp: 101 },
        weightkg: 28,
        abilities: { 0: 'Gluttony' },
    },
    Snivy: {
        types: ['Grass'],
        bs: { hp: 45, at: 45, df: 55, sa: 45, sd: 55, sp: 63 },
        weightkg: 8.1,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Solosis: {
        types: ['Psychic'],
        bs: { hp: 45, at: 30, df: 40, sa: 105, sd: 50, sp: 20 },
        weightkg: 1,
        nfe: true,
        abilities: { 0: 'Overcoat' },
    },
    Stoutland: {
        types: ['Normal'],
        bs: { hp: 85, at: 100, df: 90, sa: 45, sd: 90, sp: 80 },
        weightkg: 61,
        abilities: { 0: 'Intimidate' },
    },
    Stunfisk: {
        types: ['Ground', 'Electric'],
        bs: { hp: 109, at: 66, df: 84, sa: 81, sd: 99, sp: 32 },
        weightkg: 11,
        abilities: { 0: 'Static' },
    },
    Swadloon: {
        types: ['Bug', 'Grass'],
        bs: { hp: 55, at: 63, df: 90, sa: 50, sd: 80, sp: 42 },
        weightkg: 7.3,
        nfe: true,
        abilities: { 0: 'Leaf Guard' },
    },
    Swanna: {
        types: ['Water', 'Flying'],
        bs: { hp: 75, at: 87, df: 63, sa: 87, sd: 63, sp: 98 },
        weightkg: 24.2,
        abilities: { 0: 'Keen Eye' },
    },
    Swoobat: {
        types: ['Psychic', 'Flying'],
        bs: { hp: 67, at: 57, df: 55, sa: 77, sd: 55, sp: 114 },
        weightkg: 10.5,
        abilities: { 0: 'Unaware' },
    },
    Tepig: {
        types: ['Fire'],
        bs: { hp: 65, at: 63, df: 45, sa: 45, sd: 45, sp: 45 },
        weightkg: 9.9,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Terrakion: {
        types: ['Rock', 'Fighting'],
        bs: { hp: 91, at: 129, df: 90, sa: 72, sd: 90, sp: 108 },
        weightkg: 260,
        gender: 'N',
        abilities: { 0: 'Justified' },
    },
    Throh: {
        types: ['Fighting'],
        bs: { hp: 120, at: 100, df: 85, sa: 30, sd: 85, sp: 45 },
        weightkg: 55.5,
        gender: 'M',
        abilities: { 0: 'Guts' },
    },
    Thundurus: {
        types: ['Electric', 'Flying'],
        bs: { hp: 79, at: 115, df: 70, sa: 125, sd: 80, sp: 111 },
        weightkg: 61,
        gender: 'M',
        abilities: { 0: 'Prankster' },
        otherFormes: ['Thundurus-Therian'],
    },
    'Thundurus-Therian': {
        types: ['Electric', 'Flying'],
        bs: { hp: 79, at: 105, df: 70, sa: 145, sd: 80, sp: 101 },
        weightkg: 61,
        gender: 'M',
        abilities: { 0: 'Volt Absorb' },
        baseSpecies: 'Thundurus',
    },
    Timburr: {
        types: ['Fighting'],
        bs: { hp: 75, at: 80, df: 55, sa: 25, sd: 35, sp: 35 },
        weightkg: 12.5,
        nfe: true,
        abilities: { 0: 'Guts' },
    },
    Tirtouga: {
        types: ['Water', 'Rock'],
        bs: { hp: 54, at: 78, df: 103, sa: 53, sd: 45, sp: 22 },
        weightkg: 16.5,
        nfe: true,
        abilities: { 0: 'Solid Rock' },
    },
    Tomohawk: {
        types: ['Flying', 'Fighting'],
        bs: { hp: 105, at: 60, df: 90, sa: 115, sd: 80, sp: 85 },
        weightkg: 37.2,
        abilities: { 0: 'Intimidate' },
    },
    Tornadus: {
        types: ['Flying'],
        bs: { hp: 79, at: 115, df: 70, sa: 125, sd: 80, sp: 111 },
        weightkg: 63,
        gender: 'M',
        abilities: { 0: 'Prankster' },
        otherFormes: ['Tornadus-Therian'],
    },
    'Tornadus-Therian': {
        types: ['Flying'],
        bs: { hp: 79, at: 100, df: 80, sa: 110, sd: 90, sp: 121 },
        weightkg: 63,
        gender: 'M',
        abilities: { 0: 'Regenerator' },
        baseSpecies: 'Tornadus',
    },
    Tranquill: {
        types: ['Normal', 'Flying'],
        bs: { hp: 62, at: 77, df: 62, sa: 50, sd: 42, sp: 65 },
        weightkg: 15,
        nfe: true,
        abilities: { 0: 'Big Pecks' },
    },
    Trubbish: {
        types: ['Poison'],
        bs: { hp: 50, at: 50, df: 62, sa: 40, sd: 62, sp: 65 },
        weightkg: 31,
        nfe: true,
        abilities: { 0: 'Stench' },
    },
    Tympole: {
        types: ['Water'],
        bs: { hp: 50, at: 50, df: 40, sa: 50, sd: 40, sp: 64 },
        weightkg: 4.5,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    Tynamo: {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 45, sd: 40, sp: 60 },
        weightkg: 0.3,
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Unfezant: {
        types: ['Normal', 'Flying'],
        bs: { hp: 80, at: 105, df: 80, sa: 65, sd: 55, sp: 93 },
        weightkg: 29,
        abilities: { 0: 'Big Pecks' },
    },
    Vanillish: {
        types: ['Ice'],
        bs: { hp: 51, at: 65, df: 65, sa: 80, sd: 75, sp: 59 },
        weightkg: 41,
        nfe: true,
        abilities: { 0: 'Ice Body' },
    },
    Vanillite: {
        types: ['Ice'],
        bs: { hp: 36, at: 50, df: 50, sa: 65, sd: 60, sp: 44 },
        weightkg: 5.7,
        nfe: true,
        abilities: { 0: 'Ice Body' },
    },
    Vanilluxe: {
        types: ['Ice'],
        bs: { hp: 71, at: 95, df: 85, sa: 110, sd: 95, sp: 79 },
        weightkg: 57.5,
        abilities: { 0: 'Ice Body' },
    },
    Venipede: {
        types: ['Bug', 'Poison'],
        bs: { hp: 30, at: 45, df: 59, sa: 30, sd: 39, sp: 57 },
        weightkg: 5.3,
        nfe: true,
        abilities: { 0: 'Poison Point' },
    },
    Victini: {
        types: ['Psychic', 'Fire'],
        bs: { hp: 100, at: 100, df: 100, sa: 100, sd: 100, sp: 100 },
        weightkg: 4,
        gender: 'N',
        abilities: { 0: 'Victory Star' },
    },
    Virizion: {
        types: ['Grass', 'Fighting'],
        bs: { hp: 91, at: 90, df: 72, sa: 90, sd: 129, sp: 108 },
        weightkg: 200,
        gender: 'N',
        abilities: { 0: 'Justified' },
    },
    Volcarona: {
        types: ['Bug', 'Fire'],
        bs: { hp: 85, at: 60, df: 65, sa: 135, sd: 105, sp: 100 },
        weightkg: 46,
        abilities: { 0: 'Flame Body' },
    },
    Vullaby: {
        types: ['Dark', 'Flying'],
        bs: { hp: 70, at: 55, df: 75, sa: 45, sd: 65, sp: 60 },
        weightkg: 9,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Big Pecks' },
    },
    Watchog: {
        types: ['Normal'],
        bs: { hp: 60, at: 85, df: 69, sa: 60, sd: 69, sp: 77 },
        weightkg: 27,
        abilities: { 0: 'Illuminate' },
    },
    Whimsicott: {
        types: ['Grass'],
        bs: { hp: 60, at: 67, df: 85, sa: 77, sd: 75, sp: 116 },
        weightkg: 6.6,
        abilities: { 0: 'Prankster' },
    },
    Whirlipede: {
        types: ['Bug', 'Poison'],
        bs: { hp: 40, at: 55, df: 99, sa: 40, sd: 79, sp: 47 },
        weightkg: 58.5,
        nfe: true,
        abilities: { 0: 'Poison Point' },
    },
    Woobat: {
        types: ['Psychic', 'Flying'],
        bs: { hp: 55, at: 45, df: 43, sa: 55, sd: 43, sp: 72 },
        weightkg: 2.1,
        nfe: true,
        abilities: { 0: 'Unaware' },
    },
    Yamask: {
        types: ['Ghost'],
        bs: { hp: 38, at: 30, df: 85, sa: 55, sd: 65, sp: 30 },
        weightkg: 1.5,
        abilities: { 0: 'Mummy' },
        nfe: true,
    },
    Zebstrika: {
        types: ['Electric'],
        bs: { hp: 75, at: 100, df: 63, sa: 80, sd: 63, sp: 116 },
        weightkg: 79.5,
        abilities: { 0: 'Lightning Rod' },
    },
    Zekrom: {
        types: ['Dragon', 'Electric'],
        bs: { hp: 100, at: 150, df: 120, sa: 120, sd: 100, sp: 90 },
        weightkg: 345,
        gender: 'N',
        abilities: { 0: 'Teravolt' },
    },
    Zoroark: {
        types: ['Dark'],
        bs: { hp: 60, at: 105, df: 60, sa: 120, sd: 60, sp: 105 },
        weightkg: 81.1,
        abilities: { 0: 'Illusion' },
    },
    Zorua: {
        types: ['Dark'],
        bs: { hp: 40, at: 65, df: 40, sa: 80, sd: 40, sp: 65 },
        weightkg: 12.5,
        nfe: true,
        abilities: { 0: 'Illusion' },
    },
    Zweilous: {
        types: ['Dark', 'Dragon'],
        bs: { hp: 72, at: 85, df: 70, sa: 65, sd: 70, sp: 58 },
        weightkg: 50,
        nfe: true,
        abilities: { 0: 'Hustle' },
    },
};
const BW = (0, util_1.extend)(true, {}, DPP, BW_PATCH);
removeAttr(BW, 'Pichu', 'otherFormes');
delete BW['Pichu-Spiky-eared'];
const XY_PATCH = {
    Abomasnow: { otherFormes: ['Abomasnow-Mega'] },
    Absol: { otherFormes: ['Absol-Mega'] },
    Aerodactyl: { otherFormes: ['Aerodactyl-Mega'] },
    Aggron: { otherFormes: ['Aggron-Mega'] },
    Alakazam: { bs: { sd: 95 }, otherFormes: ['Alakazam-Mega'] },
    Altaria: { otherFormes: ['Altaria-Mega'] },
    Ampharos: { bs: { df: 85 }, otherFormes: ['Ampharos-Mega'] },
    Arceus: {
        otherFormes: [
            'Arceus-Bug',
            'Arceus-Dark',
            'Arceus-Dragon',
            'Arceus-Electric',
            'Arceus-Fairy',
            'Arceus-Fighting',
            'Arceus-Fire',
            'Arceus-Flying',
            'Arceus-Ghost',
            'Arceus-Grass',
            'Arceus-Ground',
            'Arceus-Ice',
            'Arceus-Poison',
            'Arceus-Psychic',
            'Arceus-Rock',
            'Arceus-Steel',
            'Arceus-Water',
        ],
    },
    Audino: { otherFormes: ['Audino-Mega'] },
    Azumarill: { types: ['Water', 'Fairy'], bs: { sa: 60 } },
    Azurill: { types: ['Normal', 'Fairy'] },
    Banette: { otherFormes: ['Banette-Mega'] },
    Beautifly: { bs: { sa: 100 } },
    Beedrill: { bs: { at: 90 }, otherFormes: ['Beedrill-Mega'] },
    Bellossom: { bs: { df: 95 } },
    Blastoise: { otherFormes: ['Blastoise-Mega'] },
    Blaziken: { otherFormes: ['Blaziken-Mega'] },
    Butterfree: { bs: { sa: 90 } },
    Camerupt: { otherFormes: ['Camerupt-Mega'] },
    Charizard: { otherFormes: ['Charizard-Mega-X', 'Charizard-Mega-Y'] },
    Clefable: { types: ['Fairy'], bs: { sa: 95 } },
    Clefairy: { types: ['Fairy'] },
    Cleffa: { types: ['Fairy'] },
    Cottonee: { types: ['Grass', 'Fairy'] },
    Exploud: { bs: { sd: 73 } },
    Gallade: { otherFormes: ['Gallade-Mega'] },
    Garchomp: { otherFormes: ['Garchomp-Mega'] },
    Gardevoir: { types: ['Psychic', 'Fairy'], otherFormes: ['Gardevoir-Mega'] },
    Gengar: { otherFormes: ['Gengar-Mega'] },
    Gigalith: { bs: { sd: 80 } },
    Glalie: { otherFormes: ['Glalie-Mega'] },
    Golem: { bs: { at: 120 } },
    Granbull: { types: ['Fairy'] },
    Groudon: { otherFormes: ['Groudon-Primal'] },
    Gyarados: { otherFormes: ['Gyarados-Mega'] },
    Heracross: { otherFormes: ['Heracross-Mega'] },
    Houndoom: { otherFormes: ['Houndoom-Mega'] },
    Igglybuff: { types: ['Normal', 'Fairy'] },
    Jigglypuff: { types: ['Normal', 'Fairy'] },
    Jumpluff: { bs: { sd: 95 } },
    Kangaskhan: { otherFormes: ['Kangaskhan-Mega'] },
    Kirlia: { types: ['Psychic', 'Fairy'] },
    Krookodile: { bs: { df: 80 } },
    Kyogre: { otherFormes: ['Kyogre-Primal'] },
    Latias: { otherFormes: ['Latias-Mega'] },
    Latios: { otherFormes: ['Latios-Mega'] },
    Leavanny: { bs: { sd: 80 } },
    Lopunny: { otherFormes: ['Lopunny-Mega'] },
    Lucario: { otherFormes: ['Lucario-Mega'] },
    Manectric: { otherFormes: ['Manectric-Mega'] },
    Marill: { types: ['Water', 'Fairy'] },
    Mawile: { types: ['Steel', 'Fairy'], otherFormes: ['Mawile-Mega'] },
    Medicham: { otherFormes: ['Medicham-Mega'] },
    Metagross: { otherFormes: ['Metagross-Mega'] },
    Mewtwo: { otherFormes: ['Mewtwo-Mega-X', 'Mewtwo-Mega-Y'] },
    'Mime Jr.': { types: ['Psychic', 'Fairy'] },
    'Mr. Mime': { types: ['Psychic', 'Fairy'] },
    Nidoking: { bs: { at: 102 } },
    Nidoqueen: { bs: { at: 92 } },
    Pidgeot: { bs: { sp: 101 }, otherFormes: ['Pidgeot-Mega'] },
    Pikachu: {
        bs: { df: 40, sd: 50 },
        otherFormes: [
            'Pikachu-Belle',
            'Pikachu-Cosplay',
            'Pikachu-Libre',
            'Pikachu-PhD',
            'Pikachu-Pop-Star',
            'Pikachu-Rock-Star',
        ],
    },
    Pinsir: { otherFormes: ['Pinsir-Mega'] },
    Poliwrath: { bs: { at: 95 } },
    Raichu: { bs: { sp: 110 } },
    Ralts: { types: ['Psychic', 'Fairy'] },
    Rayquaza: { otherFormes: ['Rayquaza-Mega'] },
    Roserade: { bs: { df: 65 } },
    Sableye: { otherFormes: ['Sableye-Mega'] },
    Salamence: { otherFormes: ['Salamence-Mega'] },
    Sceptile: { otherFormes: ['Sceptile-Mega'] },
    Scizor: { otherFormes: ['Scizor-Mega'] },
    Scolipede: { bs: { at: 100 } },
    Seismitoad: { bs: { at: 95 } },
    Sharpedo: { otherFormes: ['Sharpedo-Mega'] },
    Slowbro: { otherFormes: ['Slowbro-Mega'] },
    Snubbull: { types: ['Fairy'] },
    Staraptor: { bs: { sd: 60 } },
    Steelix: { otherFormes: ['Steelix-Mega'] },
    Stoutland: { bs: { at: 110 } },
    Swampert: { otherFormes: ['Swampert-Mega'] },
    Togekiss: { types: ['Fairy', 'Flying'] },
    Togepi: { types: ['Fairy'] },
    Togetic: { types: ['Fairy', 'Flying'] },
    Tyranitar: { otherFormes: ['Tyranitar-Mega'] },
    Unfezant: { bs: { at: 115 } },
    Venusaur: { otherFormes: ['Venusaur-Mega'] },
    Victreebel: { bs: { sd: 70 } },
    Vileplume: { bs: { sa: 110 } },
    Whimsicott: { types: ['Grass', 'Fairy'] },
    Wigglytuff: { types: ['Normal', 'Fairy'], bs: { sa: 85 } },
    'Aegislash-Blade': {
        types: ['Steel', 'Ghost'],
        bs: { hp: 60, at: 150, df: 50, sa: 150, sd: 50, sp: 60 },
        weightkg: 53,
        abilities: { 0: 'Stance Change' },
        otherFormes: ['Aegislash-Shield', 'Aegislash-Both'],
    },
    'Aegislash-Shield': {
        types: ['Steel', 'Ghost'],
        bs: { hp: 60, at: 50, df: 150, sa: 50, sd: 150, sp: 60 },
        weightkg: 53,
        abilities: { 0: 'Stance Change' },
        baseSpecies: 'Aegislash-Blade',
    },
    'Aegislash-Both': {
        types: ['Steel', 'Ghost'],
        bs: { hp: 60, at: 150, df: 150, sa: 150, sd: 150, sp: 60 },
        weightkg: 53,
        abilities: { 0: 'Stance Change' },
        baseSpecies: 'Aegislash-Blade',
    },
    Amaura: {
        types: ['Rock', 'Ice'],
        bs: { hp: 77, at: 59, df: 50, sa: 67, sd: 63, sp: 46 },
        weightkg: 25.2,
        nfe: true,
        abilities: { 0: 'Refrigerate' },
    },
    'Arceus-Fairy': {
        types: ['Fairy'],
        bs: { hp: 120, at: 120, df: 120, sa: 120, sd: 120, sp: 120 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Multitype' },
        baseSpecies: 'Arceus',
    },
    Aromatisse: {
        types: ['Fairy'],
        bs: { hp: 101, at: 72, df: 72, sa: 99, sd: 89, sp: 29 },
        weightkg: 15.5,
        abilities: { 0: 'Healer' },
    },
    Aurorus: {
        types: ['Rock', 'Ice'],
        bs: { hp: 123, at: 77, df: 72, sa: 99, sd: 92, sp: 58 },
        weightkg: 225,
        abilities: { 0: 'Refrigerate' },
    },
    Avalugg: {
        types: ['Ice'],
        bs: { hp: 95, at: 117, df: 184, sa: 44, sd: 46, sp: 28 },
        weightkg: 505,
        abilities: { 0: 'Own Tempo' },
    },
    Barbaracle: {
        types: ['Rock', 'Water'],
        bs: { hp: 72, at: 105, df: 115, sa: 54, sd: 86, sp: 68 },
        weightkg: 96,
        abilities: { 0: 'Tough Claws' },
    },
    Bergmite: {
        types: ['Ice'],
        bs: { hp: 55, at: 69, df: 85, sa: 32, sd: 35, sp: 28 },
        weightkg: 99.5,
        nfe: true,
        abilities: { 0: 'Own Tempo' },
    },
    Binacle: {
        types: ['Rock', 'Water'],
        bs: { hp: 42, at: 52, df: 67, sa: 39, sd: 56, sp: 50 },
        weightkg: 31,
        nfe: true,
        abilities: { 0: 'Tough Claws' },
    },
    Braixen: {
        types: ['Fire'],
        bs: { hp: 59, at: 59, df: 58, sa: 90, sd: 70, sp: 73 },
        weightkg: 14.5,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Bunnelby: {
        types: ['Normal'],
        bs: { hp: 38, at: 36, df: 38, sa: 32, sd: 36, sp: 57 },
        weightkg: 5,
        nfe: true,
        abilities: { 0: 'Pickup' },
    },
    Caimanoe: {
        types: ['Water', 'Steel'],
        bs: { hp: 73, at: 85, df: 65, sa: 80, sd: 40, sp: 87 },
        weightkg: 72.5,
        nfe: true,
        abilities: { 0: 'Water Veil' },
    },
    Carbink: {
        types: ['Rock', 'Fairy'],
        bs: { hp: 50, at: 50, df: 150, sa: 50, sd: 150, sp: 50 },
        weightkg: 5.7,
        gender: 'N',
        abilities: { 0: 'Clear Body' },
    },
    Chesnaught: {
        types: ['Grass', 'Fighting'],
        bs: { hp: 88, at: 107, df: 122, sa: 74, sd: 75, sp: 64 },
        weightkg: 90,
        abilities: { 0: 'Overgrow' },
    },
    Chespin: {
        types: ['Grass'],
        bs: { hp: 56, at: 61, df: 65, sa: 48, sd: 45, sp: 38 },
        weightkg: 9,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Clauncher: {
        types: ['Water'],
        bs: { hp: 50, at: 53, df: 62, sa: 58, sd: 63, sp: 44 },
        weightkg: 8.3,
        nfe: true,
        abilities: { 0: 'Mega Launcher' },
    },
    Clawitzer: {
        types: ['Water'],
        bs: { hp: 71, at: 73, df: 88, sa: 120, sd: 89, sp: 59 },
        weightkg: 35.3,
        abilities: { 0: 'Mega Launcher' },
    },
    Crucibelle: {
        types: ['Rock', 'Poison'],
        bs: { hp: 106, at: 105, df: 65, sa: 75, sd: 85, sp: 104 },
        weightkg: 23.6,
        abilities: { 0: 'Regenerator' },
        otherFormes: ['Crucibelle-Mega'],
    },
    Dedenne: {
        types: ['Electric', 'Fairy'],
        bs: { hp: 67, at: 58, df: 57, sa: 81, sd: 67, sp: 101 },
        weightkg: 2.2,
        abilities: { 0: 'Cheek Pouch' },
    },
    Delphox: {
        types: ['Fire', 'Psychic'],
        bs: { hp: 75, at: 69, df: 72, sa: 114, sd: 100, sp: 104 },
        weightkg: 39,
        abilities: { 0: 'Blaze' },
    },
    Diancie: {
        types: ['Rock', 'Fairy'],
        bs: { hp: 50, at: 100, df: 150, sa: 100, sd: 150, sp: 50 },
        weightkg: 8.8,
        gender: 'N',
        abilities: { 0: 'Clear Body' },
        otherFormes: ['Diancie-Mega'],
    },
    Diggersby: {
        types: ['Normal', 'Ground'],
        bs: { hp: 85, at: 56, df: 77, sa: 50, sd: 77, sp: 78 },
        weightkg: 42.4,
        abilities: { 0: 'Pickup' },
    },
    Doublade: {
        types: ['Steel', 'Ghost'],
        bs: { hp: 59, at: 110, df: 150, sa: 45, sd: 49, sp: 35 },
        weightkg: 4.5,
        nfe: true,
        abilities: { 0: 'No Guard' },
    },
    Dragalge: {
        types: ['Poison', 'Dragon'],
        bs: { hp: 65, at: 75, df: 90, sa: 97, sd: 123, sp: 44 },
        weightkg: 81.5,
        abilities: { 0: 'Poison Point' },
    },
    Espurr: {
        types: ['Psychic'],
        bs: { hp: 62, at: 48, df: 54, sa: 63, sd: 60, sp: 68 },
        weightkg: 3.5,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Fennekin: {
        types: ['Fire'],
        bs: { hp: 40, at: 45, df: 40, sa: 62, sd: 60, sp: 60 },
        weightkg: 9.4,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Flabébé: {
        types: ['Fairy'],
        bs: { hp: 44, at: 38, df: 39, sa: 61, sd: 79, sp: 42 },
        weightkg: 0.1,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Flower Veil' },
    },
    Fletchinder: {
        types: ['Fire', 'Flying'],
        bs: { hp: 62, at: 73, df: 55, sa: 56, sd: 52, sp: 84 },
        weightkg: 16,
        nfe: true,
        abilities: { 0: 'Flame Body' },
    },
    Fletchling: {
        types: ['Normal', 'Flying'],
        bs: { hp: 45, at: 50, df: 43, sa: 40, sd: 38, sp: 62 },
        weightkg: 1.7,
        nfe: true,
        abilities: { 0: 'Big Pecks' },
    },
    Floatoy: {
        types: ['Water'],
        bs: { hp: 48, at: 70, df: 40, sa: 70, sd: 30, sp: 77 },
        weightkg: 1.9,
        nfe: true,
        abilities: { 0: 'Water Veil' },
    },
    Floette: {
        types: ['Fairy'],
        bs: { hp: 54, at: 45, df: 47, sa: 75, sd: 98, sp: 52 },
        weightkg: 0.9,
        gender: 'F',
        nfe: true,
        otherFormes: ['Floette-Eternal'],
        abilities: { 0: 'Flower Veil' },
    },
    'Floette-Eternal': {
        types: ['Fairy'],
        bs: { hp: 74, at: 65, df: 67, sa: 125, sd: 128, sp: 92 },
        weightkg: 0.9,
        gender: 'F',
        abilities: { 0: 'Flower Veil' },
        baseSpecies: 'Floette',
    },
    Florges: {
        types: ['Fairy'],
        bs: { hp: 78, at: 65, df: 68, sa: 112, sd: 154, sp: 75 },
        weightkg: 10,
        gender: 'F',
        abilities: { 0: 'Flower Veil' },
    },
    Froakie: {
        types: ['Water'],
        bs: { hp: 41, at: 56, df: 40, sa: 62, sd: 44, sp: 71 },
        weightkg: 7,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Frogadier: {
        types: ['Water'],
        bs: { hp: 54, at: 63, df: 52, sa: 83, sd: 56, sp: 97 },
        weightkg: 10.9,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Furfrou: {
        types: ['Normal'],
        bs: { hp: 75, at: 80, df: 60, sa: 65, sd: 90, sp: 102 },
        weightkg: 28,
        abilities: { 0: 'Fur Coat' },
    },
    Gogoat: {
        types: ['Grass'],
        bs: { hp: 123, at: 100, df: 62, sa: 97, sd: 81, sp: 68 },
        weightkg: 91,
        abilities: { 0: 'Sap Sipper' },
    },
    Goodra: {
        types: ['Dragon'],
        bs: { hp: 90, at: 100, df: 70, sa: 110, sd: 150, sp: 80 },
        weightkg: 150.5,
        abilities: { 0: 'Sap Sipper' },
    },
    Goomy: {
        types: ['Dragon'],
        bs: { hp: 45, at: 50, df: 35, sa: 55, sd: 75, sp: 40 },
        weightkg: 2.8,
        nfe: true,
        abilities: { 0: 'Sap Sipper' },
    },
    Gourgeist: {
        types: ['Ghost', 'Grass'],
        bs: { hp: 65, at: 90, df: 122, sa: 58, sd: 75, sp: 84 },
        weightkg: 12.5,
        abilities: { 0: 'Pickup' },
        otherFormes: ['Gourgeist-Large', 'Gourgeist-Small', 'Gourgeist-Super'],
    },
    'Gourgeist-Large': {
        types: ['Ghost', 'Grass'],
        bs: { hp: 75, at: 95, df: 122, sa: 58, sd: 75, sp: 69 },
        weightkg: 14,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Gourgeist',
    },
    'Gourgeist-Small': {
        types: ['Ghost', 'Grass'],
        bs: { hp: 55, at: 85, df: 122, sa: 58, sd: 75, sp: 99 },
        weightkg: 9.5,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Gourgeist',
    },
    'Gourgeist-Super': {
        types: ['Ghost', 'Grass'],
        bs: { hp: 85, at: 100, df: 122, sa: 58, sd: 75, sp: 54 },
        weightkg: 39,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Gourgeist',
    },
    Greninja: {
        types: ['Water', 'Dark'],
        bs: { hp: 72, at: 95, df: 67, sa: 103, sd: 71, sp: 122 },
        weightkg: 40,
        abilities: { 0: 'Torrent' },
    },
    'Groudon-Primal': {
        types: ['Ground', 'Fire'],
        bs: { hp: 100, at: 180, df: 160, sa: 150, sd: 90, sp: 90 },
        weightkg: 999.7,
        gender: 'N',
        abilities: { 0: 'Desolate Land' },
        baseSpecies: 'Groudon',
    },
    Hawlucha: {
        types: ['Fighting', 'Flying'],
        bs: { hp: 78, at: 92, df: 75, sa: 74, sd: 63, sp: 118 },
        weightkg: 21.5,
        abilities: { 0: 'Limber' },
    },
    Heliolisk: {
        types: ['Electric', 'Normal'],
        bs: { hp: 62, at: 55, df: 52, sa: 109, sd: 94, sp: 109 },
        weightkg: 21,
        abilities: { 0: 'Dry Skin' },
    },
    Helioptile: {
        types: ['Electric', 'Normal'],
        bs: { hp: 44, at: 38, df: 33, sa: 61, sd: 43, sp: 70 },
        weightkg: 6,
        nfe: true,
        abilities: { 0: 'Dry Skin' },
    },
    Honedge: {
        types: ['Steel', 'Ghost'],
        bs: { hp: 45, at: 80, df: 100, sa: 35, sd: 37, sp: 28 },
        weightkg: 2,
        nfe: true,
        abilities: { 0: 'No Guard' },
    },
    Hoopa: {
        types: ['Psychic', 'Ghost'],
        bs: { hp: 80, at: 110, df: 60, sa: 150, sd: 130, sp: 70 },
        weightkg: 9,
        gender: 'N',
        abilities: { 0: 'Magician' },
        otherFormes: ['Hoopa-Unbound'],
    },
    'Hoopa-Unbound': {
        types: ['Psychic', 'Dark'],
        bs: { hp: 80, at: 160, df: 60, sa: 170, sd: 130, sp: 80 },
        weightkg: 490,
        gender: 'N',
        abilities: { 0: 'Magician' },
        baseSpecies: 'Hoopa',
    },
    Inkay: {
        types: ['Dark', 'Psychic'],
        bs: { hp: 53, at: 54, df: 53, sa: 37, sd: 46, sp: 45 },
        weightkg: 3.5,
        nfe: true,
        abilities: { 0: 'Contrary' },
    },
    Kerfluffle: {
        types: ['Fairy', 'Fighting'],
        bs: { hp: 84, at: 78, df: 86, sa: 115, sd: 88, sp: 119 },
        weightkg: 24.2,
        abilities: { 0: 'Natural Cure' },
    },
    Klefki: {
        types: ['Steel', 'Fairy'],
        bs: { hp: 57, at: 80, df: 91, sa: 80, sd: 87, sp: 75 },
        weightkg: 3,
        abilities: { 0: 'Prankster' },
    },
    'Kyogre-Primal': {
        types: ['Water'],
        bs: { hp: 100, at: 150, df: 90, sa: 180, sd: 160, sp: 90 },
        weightkg: 430,
        gender: 'N',
        abilities: { 0: 'Primordial Sea' },
        baseSpecies: 'Kyogre',
    },
    Litleo: {
        types: ['Fire', 'Normal'],
        bs: { hp: 62, at: 50, df: 58, sa: 73, sd: 54, sp: 72 },
        weightkg: 13.5,
        nfe: true,
        abilities: { 0: 'Rivalry' },
    },
    Malamar: {
        types: ['Dark', 'Psychic'],
        bs: { hp: 86, at: 92, df: 88, sa: 68, sd: 75, sp: 73 },
        weightkg: 47,
        abilities: { 0: 'Contrary' },
    },
    Meowstic: {
        types: ['Psychic'],
        bs: { hp: 74, at: 48, df: 76, sa: 83, sd: 81, sp: 104 },
        weightkg: 8.5,
        gender: 'M',
        abilities: { 0: 'Keen Eye' },
        otherFormes: ['Meowstic-F'],
    },
    'Meowstic-F': {
        types: ['Psychic'],
        bs: { hp: 74, at: 48, df: 76, sa: 83, sd: 81, sp: 104 },
        weightkg: 8.5,
        gender: 'F',
        abilities: { 0: 'Keen Eye' },
        baseSpecies: 'Meowstic',
    },
    Naviathan: {
        types: ['Water', 'Steel'],
        bs: { hp: 103, at: 110, df: 90, sa: 95, sd: 65, sp: 97 },
        weightkg: 510,
        abilities: { 0: 'Water Veil' },
    },
    Noibat: {
        types: ['Flying', 'Dragon'],
        bs: { hp: 40, at: 30, df: 35, sa: 45, sd: 40, sp: 55 },
        weightkg: 8,
        nfe: true,
        abilities: { 0: 'Frisk' },
    },
    Noivern: {
        types: ['Flying', 'Dragon'],
        bs: { hp: 85, at: 70, df: 80, sa: 97, sd: 80, sp: 123 },
        weightkg: 85,
        abilities: { 0: 'Frisk' },
    },
    Pancham: {
        types: ['Fighting'],
        bs: { hp: 67, at: 82, df: 62, sa: 46, sd: 48, sp: 43 },
        weightkg: 8,
        nfe: true,
        abilities: { 0: 'Iron Fist' },
    },
    Pangoro: {
        types: ['Fighting', 'Dark'],
        bs: { hp: 95, at: 124, df: 78, sa: 69, sd: 71, sp: 58 },
        weightkg: 136,
        abilities: { 0: 'Iron Fist' },
    },
    Phantump: {
        types: ['Ghost', 'Grass'],
        bs: { hp: 43, at: 70, df: 48, sa: 50, sd: 60, sp: 38 },
        weightkg: 7,
        nfe: true,
        abilities: { 0: 'Natural Cure' },
    },
    'Pikachu-Belle': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'F',
        abilities: { 0: 'Lightning Rod' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Cosplay': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'F',
        abilities: { 0: 'Lightning Rod' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Libre': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'F',
        abilities: { 0: 'Lightning Rod' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-PhD': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'F',
        abilities: { 0: 'Lightning Rod' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Pop-Star': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'F',
        abilities: { 0: 'Lightning Rod' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Rock-Star': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'F',
        abilities: { 0: 'Lightning Rod' },
        baseSpecies: 'Pikachu',
    },
    Plasmanta: {
        types: ['Electric', 'Poison'],
        bs: { hp: 60, at: 57, df: 119, sa: 131, sd: 98, sp: 100 },
        weightkg: 460,
        abilities: { 0: 'Storm Drain' },
    },
    Pluffle: {
        types: ['Fairy'],
        bs: { hp: 74, at: 38, df: 51, sa: 65, sd: 78, sp: 49 },
        weightkg: 1.8,
        nfe: true,
        abilities: { 0: 'Natural Cure' },
    },
    Pumpkaboo: {
        types: ['Ghost', 'Grass'],
        bs: { hp: 49, at: 66, df: 70, sa: 44, sd: 55, sp: 51 },
        weightkg: 5,
        nfe: true,
        abilities: { 0: 'Pickup' },
        otherFormes: ['Pumpkaboo-Large', 'Pumpkaboo-Small', 'Pumpkaboo-Super'],
    },
    'Pumpkaboo-Large': {
        types: ['Ghost', 'Grass'],
        bs: { hp: 54, at: 66, df: 70, sa: 44, sd: 55, sp: 46 },
        weightkg: 7.5,
        nfe: true,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Pumpkaboo',
    },
    'Pumpkaboo-Small': {
        types: ['Ghost', 'Grass'],
        bs: { hp: 44, at: 66, df: 70, sa: 44, sd: 55, sp: 56 },
        weightkg: 3.5,
        nfe: true,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Pumpkaboo',
    },
    'Pumpkaboo-Super': {
        types: ['Ghost', 'Grass'],
        bs: { hp: 59, at: 66, df: 70, sa: 44, sd: 55, sp: 41 },
        weightkg: 15,
        nfe: true,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Pumpkaboo',
    },
    Pyroar: {
        types: ['Fire', 'Normal'],
        bs: { hp: 86, at: 68, df: 72, sa: 109, sd: 66, sp: 106 },
        weightkg: 81.5,
        abilities: { 0: 'Rivalry' },
    },
    Quilladin: {
        types: ['Grass'],
        bs: { hp: 61, at: 78, df: 95, sa: 56, sd: 58, sp: 57 },
        weightkg: 29,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Scatterbug: {
        types: ['Bug'],
        bs: { hp: 38, at: 35, df: 40, sa: 27, sd: 25, sp: 35 },
        weightkg: 2.5,
        nfe: true,
        abilities: { 0: 'Shield Dust' },
    },
    Skiddo: {
        types: ['Grass'],
        bs: { hp: 66, at: 65, df: 48, sa: 62, sd: 57, sp: 52 },
        weightkg: 31,
        nfe: true,
        abilities: { 0: 'Sap Sipper' },
    },
    Skrelp: {
        types: ['Poison', 'Water'],
        bs: { hp: 50, at: 60, df: 60, sa: 60, sd: 60, sp: 30 },
        weightkg: 7.3,
        nfe: true,
        abilities: { 0: 'Poison Point' },
    },
    Sliggoo: {
        types: ['Dragon'],
        bs: { hp: 68, at: 75, df: 53, sa: 83, sd: 113, sp: 60 },
        weightkg: 17.5,
        nfe: true,
        abilities: { 0: 'Sap Sipper' },
    },
    Slurpuff: {
        types: ['Fairy'],
        bs: { hp: 82, at: 80, df: 86, sa: 85, sd: 75, sp: 72 },
        weightkg: 5,
        abilities: { 0: 'Sweet Veil' },
    },
    Snugglow: {
        types: ['Electric', 'Poison'],
        bs: { hp: 40, at: 37, df: 79, sa: 91, sd: 68, sp: 70 },
        weightkg: 6,
        nfe: true,
        abilities: { 0: 'Storm Drain' },
    },
    Spewpa: {
        types: ['Bug'],
        bs: { hp: 45, at: 22, df: 60, sa: 27, sd: 30, sp: 29 },
        weightkg: 8.4,
        nfe: true,
        abilities: { 0: 'Shed Skin' },
    },
    Spritzee: {
        types: ['Fairy'],
        bs: { hp: 78, at: 52, df: 60, sa: 63, sd: 65, sp: 23 },
        weightkg: 0.5,
        nfe: true,
        abilities: { 0: 'Healer' },
    },
    Swirlix: {
        types: ['Fairy'],
        bs: { hp: 62, at: 48, df: 66, sa: 59, sd: 57, sp: 49 },
        weightkg: 3.5,
        nfe: true,
        abilities: { 0: 'Sweet Veil' },
    },
    Sylveon: {
        types: ['Fairy'],
        bs: { hp: 95, at: 65, df: 65, sa: 110, sd: 130, sp: 60 },
        weightkg: 23.5,
        abilities: { 0: 'Cute Charm' },
    },
    Talonflame: {
        types: ['Fire', 'Flying'],
        bs: { hp: 78, at: 81, df: 71, sa: 74, sd: 69, sp: 126 },
        weightkg: 24.5,
        abilities: { 0: 'Flame Body' },
    },
    Trevenant: {
        types: ['Ghost', 'Grass'],
        bs: { hp: 85, at: 110, df: 76, sa: 65, sd: 82, sp: 56 },
        weightkg: 71,
        abilities: { 0: 'Natural Cure' },
    },
    Tyrantrum: {
        types: ['Rock', 'Dragon'],
        bs: { hp: 82, at: 121, df: 119, sa: 69, sd: 59, sp: 71 },
        weightkg: 270,
        abilities: { 0: 'Strong Jaw' },
    },
    Tyrunt: {
        types: ['Rock', 'Dragon'],
        bs: { hp: 58, at: 89, df: 77, sa: 45, sd: 45, sp: 48 },
        weightkg: 26,
        nfe: true,
        abilities: { 0: 'Strong Jaw' },
    },
    Vivillon: {
        types: ['Bug', 'Flying'],
        bs: { hp: 80, at: 52, df: 50, sa: 90, sd: 50, sp: 89 },
        weightkg: 17,
        abilities: { 0: 'Shield Dust' },
        otherFormes: ['Vivillon-Fancy', 'Vivillon-Pokeball'],
    },
    'Vivillon-Fancy': {
        types: ['Bug', 'Flying'],
        bs: { hp: 80, at: 52, df: 50, sa: 90, sd: 50, sp: 89 },
        weightkg: 17,
        abilities: { 0: 'Shield Dust' },
        baseSpecies: 'Vivillon',
    },
    'Vivillon-Pokeball': {
        types: ['Bug', 'Flying'],
        bs: { hp: 80, at: 52, df: 50, sa: 90, sd: 50, sp: 89 },
        weightkg: 17,
        abilities: { 0: 'Shield Dust' },
        baseSpecies: 'Vivillon',
    },
    Volcanion: {
        types: ['Fire', 'Water'],
        bs: { hp: 80, at: 110, df: 120, sa: 130, sd: 90, sp: 70 },
        weightkg: 195,
        gender: 'N',
        abilities: { 0: 'Water Absorb' },
    },
    Volkraken: {
        types: ['Water', 'Fire'],
        bs: { hp: 100, at: 45, df: 80, sa: 135, sd: 100, sp: 95 },
        weightkg: 44.5,
        abilities: { 0: 'Analytic' },
    },
    Volkritter: {
        types: ['Water', 'Fire'],
        bs: { hp: 60, at: 30, df: 50, sa: 80, sd: 60, sp: 70 },
        weightkg: 15,
        nfe: true,
        abilities: { 0: 'Anticipation' },
    },
    Xerneas: {
        types: ['Fairy'],
        bs: { hp: 126, at: 131, df: 95, sa: 131, sd: 98, sp: 99 },
        weightkg: 215,
        gender: 'N',
        abilities: { 0: 'Fairy Aura' },
    },
    Yveltal: {
        types: ['Dark', 'Flying'],
        bs: { hp: 126, at: 131, df: 95, sa: 131, sd: 98, sp: 99 },
        weightkg: 203,
        gender: 'N',
        abilities: { 0: 'Dark Aura' },
    },
    Zygarde: {
        types: ['Dragon', 'Ground'],
        bs: { hp: 108, at: 100, df: 121, sa: 81, sd: 95, sp: 95 },
        weightkg: 305,
        gender: 'N',
        abilities: { 0: 'Aura Break' },
    },
    'Abomasnow-Mega': {
        types: ['Grass', 'Ice'],
        bs: { hp: 90, at: 132, df: 105, sa: 132, sd: 105, sp: 30 },
        weightkg: 185,
        abilities: { 0: 'Snow Warning' },
        baseSpecies: 'Abomasnow',
    },
    'Absol-Mega': {
        types: ['Dark'],
        bs: { hp: 65, at: 150, df: 60, sa: 115, sd: 60, sp: 115 },
        weightkg: 49,
        abilities: { 0: 'Magic Bounce' },
        baseSpecies: 'Absol',
    },
    'Aerodactyl-Mega': {
        types: ['Rock', 'Flying'],
        bs: { hp: 80, at: 135, df: 85, sa: 70, sd: 95, sp: 150 },
        weightkg: 79,
        abilities: { 0: 'Tough Claws' },
        baseSpecies: 'Aerodactyl',
    },
    'Aggron-Mega': {
        types: ['Steel'],
        bs: { hp: 70, at: 140, df: 230, sa: 60, sd: 80, sp: 50 },
        weightkg: 395,
        abilities: { 0: 'Filter' },
        baseSpecies: 'Aggron',
    },
    'Alakazam-Mega': {
        types: ['Psychic'],
        bs: { hp: 55, at: 50, df: 65, sa: 175, sd: 95, sp: 150 },
        weightkg: 48,
        abilities: { 0: 'Trace' },
        baseSpecies: 'Alakazam',
    },
    'Altaria-Mega': {
        types: ['Dragon', 'Fairy'],
        bs: { hp: 75, at: 110, df: 110, sa: 110, sd: 105, sp: 80 },
        weightkg: 20.6,
        abilities: { 0: 'Pixilate' },
        baseSpecies: 'Altaria',
    },
    'Ampharos-Mega': {
        types: ['Electric', 'Dragon'],
        bs: { hp: 90, at: 95, df: 105, sa: 165, sd: 110, sp: 45 },
        weightkg: 61.5,
        abilities: { 0: 'Mold Breaker' },
        baseSpecies: 'Ampharos',
    },
    'Audino-Mega': {
        types: ['Normal', 'Fairy'],
        bs: { hp: 103, at: 60, df: 126, sa: 80, sd: 126, sp: 50 },
        weightkg: 32,
        abilities: { 0: 'Healer' },
        baseSpecies: 'Audino',
    },
    'Banette-Mega': {
        types: ['Ghost'],
        bs: { hp: 64, at: 165, df: 75, sa: 93, sd: 83, sp: 75 },
        weightkg: 13,
        abilities: { 0: 'Prankster' },
        baseSpecies: 'Banette',
    },
    'Beedrill-Mega': {
        types: ['Bug', 'Poison'],
        bs: { hp: 65, at: 150, df: 40, sa: 15, sd: 80, sp: 145 },
        weightkg: 40.5,
        abilities: { 0: 'Adaptability' },
        baseSpecies: 'Beedrill',
    },
    'Blastoise-Mega': {
        types: ['Water'],
        bs: { hp: 79, at: 103, df: 120, sa: 135, sd: 115, sp: 78 },
        weightkg: 101.1,
        abilities: { 0: 'Mega Launcher' },
        baseSpecies: 'Blastoise',
    },
    'Blaziken-Mega': {
        types: ['Fire', 'Fighting'],
        bs: { hp: 80, at: 160, df: 80, sa: 130, sd: 80, sp: 100 },
        weightkg: 52,
        abilities: { 0: 'Speed Boost' },
        baseSpecies: 'Blaziken',
    },
    'Camerupt-Mega': {
        types: ['Fire', 'Ground'],
        bs: { hp: 70, at: 120, df: 100, sa: 145, sd: 105, sp: 20 },
        weightkg: 320.5,
        abilities: { 0: 'Sheer Force' },
        baseSpecies: 'Camerupt',
    },
    'Charizard-Mega-X': {
        types: ['Fire', 'Dragon'],
        bs: { hp: 78, at: 130, df: 111, sa: 130, sd: 85, sp: 100 },
        weightkg: 110.5,
        abilities: { 0: 'Tough Claws' },
        baseSpecies: 'Charizard',
    },
    'Charizard-Mega-Y': {
        types: ['Fire', 'Flying'],
        bs: { hp: 78, at: 104, df: 78, sa: 159, sd: 115, sp: 100 },
        weightkg: 100.5,
        abilities: { 0: 'Drought' },
        baseSpecies: 'Charizard',
    },
    'Crucibelle-Mega': {
        types: ['Rock', 'Poison'],
        bs: { hp: 106, at: 135, df: 75, sa: 85, sd: 125, sp: 114 },
        weightkg: 22.5,
        abilities: { 0: 'Magic Guard' },
        baseSpecies: 'Crucibelle',
    },
    'Diancie-Mega': {
        types: ['Rock', 'Fairy'],
        bs: { hp: 50, at: 160, df: 110, sa: 160, sd: 110, sp: 110 },
        weightkg: 27.8,
        gender: 'N',
        abilities: { 0: 'Magic Bounce' },
        baseSpecies: 'Diancie',
    },
    'Gallade-Mega': {
        types: ['Psychic', 'Fighting'],
        bs: { hp: 68, at: 165, df: 95, sa: 65, sd: 115, sp: 110 },
        weightkg: 56.4,
        gender: 'M',
        abilities: { 0: 'Inner Focus' },
        baseSpecies: 'Gallade',
    },
    'Garchomp-Mega': {
        types: ['Dragon', 'Ground'],
        bs: { hp: 108, at: 170, df: 115, sa: 120, sd: 95, sp: 92 },
        weightkg: 95,
        abilities: { 0: 'Sand Force' },
        baseSpecies: 'Garchomp',
    },
    'Gardevoir-Mega': {
        types: ['Psychic', 'Fairy'],
        bs: { hp: 68, at: 85, df: 65, sa: 165, sd: 135, sp: 100 },
        weightkg: 48.4,
        abilities: { 0: 'Pixilate' },
        baseSpecies: 'Gardevoir',
    },
    'Gengar-Mega': {
        types: ['Ghost', 'Poison'],
        bs: { hp: 60, at: 65, df: 80, sa: 170, sd: 95, sp: 130 },
        weightkg: 40.5,
        abilities: { 0: 'Shadow Tag' },
        baseSpecies: 'Gengar',
    },
    'Glalie-Mega': {
        types: ['Ice'],
        bs: { hp: 80, at: 120, df: 80, sa: 120, sd: 80, sp: 100 },
        weightkg: 350.2,
        abilities: { 0: 'Refrigerate' },
        baseSpecies: 'Glalie',
    },
    'Gyarados-Mega': {
        types: ['Water', 'Dark'],
        bs: { hp: 95, at: 155, df: 109, sa: 70, sd: 130, sp: 81 },
        weightkg: 305,
        abilities: { 0: 'Mold Breaker' },
        baseSpecies: 'Gyarados',
    },
    'Heracross-Mega': {
        types: ['Bug', 'Fighting'],
        bs: { hp: 80, at: 185, df: 115, sa: 40, sd: 105, sp: 75 },
        weightkg: 62.5,
        abilities: { 0: 'Skill Link' },
        baseSpecies: 'Heracross',
    },
    'Houndoom-Mega': {
        types: ['Dark', 'Fire'],
        bs: { hp: 75, at: 90, df: 90, sa: 140, sd: 90, sp: 115 },
        weightkg: 49.5,
        abilities: { 0: 'Solar Power' },
        baseSpecies: 'Houndoom',
    },
    'Kangaskhan-Mega': {
        types: ['Normal'],
        bs: { hp: 105, at: 125, df: 100, sa: 60, sd: 100, sp: 100 },
        weightkg: 100,
        gender: 'F',
        abilities: { 0: 'Parental Bond' },
        baseSpecies: 'Kangaskhan',
    },
    'Latias-Mega': {
        types: ['Dragon', 'Psychic'],
        bs: { hp: 80, at: 100, df: 120, sa: 140, sd: 150, sp: 110 },
        weightkg: 52,
        gender: 'F',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Latias',
    },
    'Latios-Mega': {
        types: ['Dragon', 'Psychic'],
        bs: { hp: 80, at: 130, df: 100, sa: 160, sd: 120, sp: 110 },
        weightkg: 70,
        gender: 'M',
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Latios',
    },
    'Lopunny-Mega': {
        types: ['Normal', 'Fighting'],
        bs: { hp: 65, at: 136, df: 94, sa: 54, sd: 96, sp: 135 },
        weightkg: 28.3,
        abilities: { 0: 'Scrappy' },
        baseSpecies: 'Lopunny',
    },
    'Lucario-Mega': {
        types: ['Fighting', 'Steel'],
        bs: { hp: 70, at: 145, df: 88, sa: 140, sd: 70, sp: 112 },
        weightkg: 57.5,
        abilities: { 0: 'Adaptability' },
        baseSpecies: 'Lucario',
    },
    'Manectric-Mega': {
        types: ['Electric'],
        bs: { hp: 70, at: 75, df: 80, sa: 135, sd: 80, sp: 135 },
        weightkg: 44,
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Manectric',
    },
    'Mawile-Mega': {
        types: ['Steel', 'Fairy'],
        bs: { hp: 50, at: 105, df: 125, sa: 55, sd: 95, sp: 50 },
        weightkg: 23.5,
        abilities: { 0: 'Huge Power' },
        baseSpecies: 'Mawile',
    },
    'Medicham-Mega': {
        types: ['Fighting', 'Psychic'],
        bs: { hp: 60, at: 100, df: 85, sa: 80, sd: 85, sp: 100 },
        weightkg: 31.5,
        abilities: { 0: 'Pure Power' },
        baseSpecies: 'Medicham',
    },
    'Metagross-Mega': {
        types: ['Steel', 'Psychic'],
        bs: { hp: 80, at: 145, df: 150, sa: 105, sd: 110, sp: 110 },
        weightkg: 942.9,
        gender: 'N',
        abilities: { 0: 'Tough Claws' },
        baseSpecies: 'Metagross',
    },
    'Mewtwo-Mega-X': {
        types: ['Psychic', 'Fighting'],
        bs: { hp: 106, at: 190, df: 100, sa: 154, sd: 100, sp: 130 },
        weightkg: 127,
        gender: 'N',
        abilities: { 0: 'Steadfast' },
        baseSpecies: 'Mewtwo',
    },
    'Mewtwo-Mega-Y': {
        types: ['Psychic'],
        bs: { hp: 106, at: 150, df: 70, sa: 194, sd: 120, sp: 140 },
        weightkg: 33,
        gender: 'N',
        abilities: { 0: 'Insomnia' },
        baseSpecies: 'Mewtwo',
    },
    'Pidgeot-Mega': {
        types: ['Normal', 'Flying'],
        bs: { hp: 83, at: 80, df: 80, sa: 135, sd: 80, sp: 121 },
        weightkg: 50.5,
        abilities: { 0: 'No Guard' },
        baseSpecies: 'Pidgeot',
    },
    'Pinsir-Mega': {
        types: ['Bug', 'Flying'],
        bs: { hp: 65, at: 155, df: 120, sa: 65, sd: 90, sp: 105 },
        weightkg: 59,
        abilities: { 0: 'Aerilate' },
        baseSpecies: 'Pinsir',
    },
    'Rayquaza-Mega': {
        types: ['Dragon', 'Flying'],
        bs: { hp: 105, at: 180, df: 100, sa: 180, sd: 100, sp: 115 },
        weightkg: 392,
        gender: 'N',
        abilities: { 0: 'Delta Stream' },
        baseSpecies: 'Rayquaza',
    },
    'Sableye-Mega': {
        types: ['Dark', 'Ghost'],
        bs: { hp: 50, at: 85, df: 125, sa: 85, sd: 115, sp: 20 },
        weightkg: 161,
        abilities: { 0: 'Magic Bounce' },
        baseSpecies: 'Sableye',
    },
    'Salamence-Mega': {
        types: ['Dragon', 'Flying'],
        bs: { hp: 95, at: 145, df: 130, sa: 120, sd: 90, sp: 120 },
        weightkg: 112.6,
        abilities: { 0: 'Aerilate' },
        baseSpecies: 'Salamence',
    },
    'Sceptile-Mega': {
        types: ['Grass', 'Dragon'],
        bs: { hp: 70, at: 110, df: 75, sa: 145, sd: 85, sp: 145 },
        weightkg: 55.2,
        abilities: { 0: 'Lightning Rod' },
        baseSpecies: 'Sceptile',
    },
    'Scizor-Mega': {
        types: ['Bug', 'Steel'],
        bs: { hp: 70, at: 150, df: 140, sa: 65, sd: 100, sp: 75 },
        weightkg: 125,
        abilities: { 0: 'Technician' },
        baseSpecies: 'Scizor',
    },
    'Sharpedo-Mega': {
        types: ['Water', 'Dark'],
        bs: { hp: 70, at: 140, df: 70, sa: 110, sd: 65, sp: 105 },
        weightkg: 130.3,
        abilities: { 0: 'Strong Jaw' },
        baseSpecies: 'Sharpedo',
    },
    'Slowbro-Mega': {
        types: ['Water', 'Psychic'],
        bs: { hp: 95, at: 75, df: 180, sa: 130, sd: 80, sp: 30 },
        weightkg: 120,
        abilities: { 0: 'Shell Armor' },
        baseSpecies: 'Slowbro',
    },
    'Steelix-Mega': {
        types: ['Steel', 'Ground'],
        bs: { hp: 75, at: 125, df: 230, sa: 55, sd: 95, sp: 30 },
        weightkg: 740,
        abilities: { 0: 'Sand Force' },
        baseSpecies: 'Steelix',
    },
    'Swampert-Mega': {
        types: ['Water', 'Ground'],
        bs: { hp: 100, at: 150, df: 110, sa: 95, sd: 110, sp: 70 },
        weightkg: 102,
        abilities: { 0: 'Swift Swim' },
        baseSpecies: 'Swampert',
    },
    'Tyranitar-Mega': {
        types: ['Rock', 'Dark'],
        bs: { hp: 100, at: 164, df: 150, sa: 95, sd: 120, sp: 71 },
        weightkg: 255,
        abilities: { 0: 'Sand Stream' },
        baseSpecies: 'Tyranitar',
    },
    'Venusaur-Mega': {
        types: ['Grass', 'Poison'],
        bs: { hp: 80, at: 100, df: 123, sa: 122, sd: 120, sp: 80 },
        weightkg: 155.5,
        abilities: { 0: 'Thick Fat' },
        baseSpecies: 'Venusaur',
    },
};
const XY = (0, util_1.extend)(true, {}, BW, XY_PATCH);
const SM_PATCH = {
    'Alakazam-Mega': { bs: { sd: 105 } },
    Arbok: { bs: { at: 95 } },
    Ariados: { bs: { sd: 70 } },
    Beartic: { bs: { at: 130 } },
    Chimecho: { bs: { hp: 75, df: 80, sd: 90 } },
    Corsola: { bs: { hp: 65, df: 95, sd: 95 } },
    'Crucibelle-Mega': { bs: { sa: 91, sp: 108 } },
    Crustle: { bs: { at: 105 } },
    Cryogonal: { bs: { hp: 80, df: 50 } },
    Delcatty: { bs: { sp: 90 } },
    Diglett: { otherFormes: ['Diglett-Alola'] },
    Dodrio: { bs: { sp: 110 } },
    Dugtrio: { bs: { at: 100 }, otherFormes: ['Dugtrio-Alola'] },
    Eevee: { otherFormes: ['Eevee-Starter'] },
    Electrode: { bs: { sp: 150 } },
    Exeggutor: { bs: { sd: 75 }, otherFormes: ['Exeggutor-Alola'] },
    'Farfetch\u2019d': { bs: { at: 90 } },
    Gengar: { abilities: { 0: 'Cursed Body' } },
    Geodude: { otherFormes: ['Geodude-Alola'] },
    Golem: { otherFormes: ['Golem-Alola'] },
    Graveler: { otherFormes: ['Graveler-Alola'] },
    Greninja: { otherFormes: ['Greninja-Ash', 'Greninja-Bond'] },
    Grimer: { otherFormes: ['Grimer-Alola'] },
    Illumise: { bs: { df: 75, sd: 85 } },
    Lunatone: { bs: { hp: 90 } },
    Magcargo: { bs: { hp: 60, sa: 90 } },
    Mantine: { bs: { hp: 85 } },
    Marowak: { otherFormes: ['Marowak-Alola', 'Marowak-Alola-Totem'] },
    Masquerain: { bs: { sa: 100, sp: 80 } },
    Meowth: { otherFormes: ['Meowth-Alola'] },
    Muk: { otherFormes: ['Muk-Alola'] },
    Necturna: { bs: { sp: 58 } },
    Ninetales: { otherFormes: ['Ninetales-Alola'] },
    Naviathan: { abilities: { 0: 'Guts' } },
    Noctowl: { bs: { sa: 86 } },
    Pelipper: { bs: { sa: 95 } },
    Persian: { otherFormes: ['Persian-Alola'] },
    Pikachu: {
        otherFormes: [
            'Pikachu-Alola',
            'Pikachu-Hoenn',
            'Pikachu-Kalos',
            'Pikachu-Original',
            'Pikachu-Partner',
            'Pikachu-Sinnoh',
            'Pikachu-Starter',
            'Pikachu-Unova',
        ],
    },
    Qwilfish: { bs: { df: 85 } },
    Raichu: { otherFormes: ['Raichu-Alola'] },
    Raticate: { otherFormes: ['Raticate-Alola', 'Raticate-Alola-Totem'] },
    Rattata: { otherFormes: ['Rattata-Alola'] },
    Sandshrew: { otherFormes: ['Sandshrew-Alola'] },
    Sandslash: { otherFormes: ['Sandslash-Alola'] },
    Solrock: { bs: { hp: 90 } },
    Swellow: { bs: { sa: 75 } },
    Volbeat: { bs: { df: 75, sd: 85 } },
    Vulpix: { otherFormes: ['Vulpix-Alola'] },
    Woobat: { bs: { hp: 65 } },
    Zygarde: { otherFormes: ['Zygarde-10%', 'Zygarde-Complete'] },
    Araquanid: {
        types: ['Water', 'Bug'],
        bs: { hp: 68, at: 70, df: 92, sa: 50, sd: 132, sp: 42 },
        weightkg: 82,
        abilities: { 0: 'Water Bubble' },
        otherFormes: ['Araquanid-Totem'],
    },
    'Araquanid-Totem': {
        types: ['Water', 'Bug'],
        bs: { hp: 68, at: 70, df: 92, sa: 50, sd: 132, sp: 42 },
        weightkg: 217.5,
        abilities: { 0: 'Water Bubble' },
        baseSpecies: 'Araquanid',
    },
    Bewear: {
        types: ['Normal', 'Fighting'],
        bs: { hp: 120, at: 125, df: 80, sa: 55, sd: 60, sp: 60 },
        weightkg: 135,
        abilities: { 0: 'Fluffy' },
    },
    Blacephalon: {
        types: ['Fire', 'Ghost'],
        bs: { hp: 53, at: 127, df: 53, sa: 151, sd: 79, sp: 107 },
        weightkg: 13,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    Bounsweet: {
        types: ['Grass'],
        bs: { hp: 42, at: 30, df: 38, sa: 30, sd: 38, sp: 32 },
        weightkg: 3.2,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Leaf Guard' },
    },
    Brionne: {
        types: ['Water'],
        bs: { hp: 60, at: 69, df: 69, sa: 91, sd: 81, sp: 50 },
        weightkg: 17.5,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Bruxish: {
        types: ['Water', 'Psychic'],
        bs: { hp: 68, at: 105, df: 70, sa: 70, sd: 70, sp: 92 },
        weightkg: 19,
        abilities: { 0: 'Dazzling' },
    },
    Buzzwole: {
        types: ['Bug', 'Fighting'],
        bs: { hp: 107, at: 139, df: 139, sa: 53, sd: 53, sp: 79 },
        weightkg: 333.6,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    Caribolt: {
        types: ['Grass', 'Electric'],
        bs: { hp: 84, at: 106, df: 82, sa: 77, sd: 80, sp: 106 },
        weightkg: 140,
        abilities: { 0: 'Overgrow' },
    },
    Celesteela: {
        types: ['Steel', 'Flying'],
        bs: { hp: 97, at: 101, df: 103, sa: 107, sd: 101, sp: 61 },
        weightkg: 999.9,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    Charjabug: {
        types: ['Bug', 'Electric'],
        bs: { hp: 57, at: 82, df: 95, sa: 55, sd: 75, sp: 36 },
        weightkg: 10.5,
        nfe: true,
        abilities: { 0: 'Battery' },
    },
    Comfey: {
        types: ['Fairy'],
        bs: { hp: 51, at: 52, df: 90, sa: 82, sd: 110, sp: 100 },
        weightkg: 0.3,
        abilities: { 0: 'Flower Veil' },
    },
    Cosmoem: {
        types: ['Psychic'],
        bs: { hp: 43, at: 29, df: 131, sa: 29, sd: 131, sp: 37 },
        weightkg: 999.9,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Sturdy' },
    },
    Coribalis: {
        types: ['Water', 'Bug'],
        bs: { hp: 76, at: 69, df: 90, sa: 65, sd: 77, sp: 43 },
        weightkg: 24.5,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Cosmog: {
        types: ['Psychic'],
        bs: { hp: 43, at: 29, df: 31, sa: 29, sd: 31, sp: 37 },
        weightkg: 0.1,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Unaware' },
    },
    Crabominable: {
        types: ['Fighting', 'Ice'],
        bs: { hp: 97, at: 132, df: 77, sa: 62, sd: 67, sp: 43 },
        weightkg: 180,
        abilities: { 0: 'Hyper Cutter' },
    },
    Crabrawler: {
        types: ['Fighting'],
        bs: { hp: 47, at: 82, df: 57, sa: 42, sd: 47, sp: 63 },
        weightkg: 7,
        nfe: true,
        abilities: { 0: 'Hyper Cutter' },
    },
    Cutiefly: {
        types: ['Bug', 'Fairy'],
        bs: { hp: 40, at: 45, df: 40, sa: 55, sd: 40, sp: 84 },
        weightkg: 0.2,
        nfe: true,
        abilities: { 0: 'Honey Gather' },
    },
    Dartrix: {
        types: ['Grass', 'Flying'],
        bs: { hp: 78, at: 75, df: 75, sa: 70, sd: 70, sp: 52 },
        weightkg: 16,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Decidueye: {
        types: ['Grass', 'Ghost'],
        bs: { hp: 78, at: 107, df: 75, sa: 100, sd: 100, sp: 70 },
        weightkg: 36.6,
        abilities: { 0: 'Overgrow' },
    },
    Dewpider: {
        types: ['Water', 'Bug'],
        bs: { hp: 38, at: 40, df: 52, sa: 40, sd: 72, sp: 27 },
        weightkg: 4,
        nfe: true,
        abilities: { 0: 'Water Bubble' },
    },
    Dhelmise: {
        types: ['Ghost', 'Grass'],
        bs: { hp: 70, at: 131, df: 100, sa: 86, sd: 90, sp: 40 },
        weightkg: 210,
        gender: 'N',
        abilities: { 0: 'Steelworker' },
    },
    Drampa: {
        types: ['Normal', 'Dragon'],
        bs: { hp: 78, at: 60, df: 85, sa: 135, sd: 91, sp: 36 },
        weightkg: 185,
        abilities: { 0: 'Berserk' },
    },
    'Diglett-Alola': {
        types: ['Ground', 'Steel'],
        bs: { hp: 10, at: 55, df: 30, sa: 35, sd: 45, sp: 90 },
        weightkg: 1,
        nfe: true,
        abilities: { 0: 'Sand Veil' },
        baseSpecies: 'Diglett',
    },
    'Dugtrio-Alola': {
        types: ['Ground', 'Steel'],
        bs: { hp: 35, at: 100, df: 60, sa: 50, sd: 70, sp: 110 },
        weightkg: 66.6,
        abilities: { 0: 'Sand Veil' },
        baseSpecies: 'Dugtrio',
    },
    'Eevee-Starter': {
        types: ['Normal'],
        bs: { hp: 65, at: 75, df: 70, sa: 65, sd: 85, sp: 75 },
        weightkg: 6.5,
        abilities: { 0: 'Run Away' },
        baseSpecies: 'Eevee',
    },
    Electrelk: {
        types: ['Grass', 'Electric'],
        bs: { hp: 59, at: 81, df: 67, sa: 57, sd: 55, sp: 101 },
        weightkg: 41.5,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Equilibra: {
        types: ['Steel', 'Ground'],
        bs: { hp: 102, at: 50, df: 96, sa: 133, sd: 118, sp: 60 },
        weightkg: 51.3,
        gender: 'N',
        abilities: { 0: 'Levitate' },
    },
    'Exeggutor-Alola': {
        types: ['Grass', 'Dragon'],
        bs: { hp: 95, at: 105, df: 85, sa: 125, sd: 75, sp: 45 },
        weightkg: 415.6,
        abilities: { 0: 'Frisk' },
        baseSpecies: 'Exeggutor',
    },
    Fawnifer: {
        types: ['Grass'],
        bs: { hp: 49, at: 61, df: 42, sa: 52, sd: 40, sp: 76 },
        weightkg: 6.9,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Fomantis: {
        types: ['Grass'],
        bs: { hp: 40, at: 55, df: 35, sa: 50, sd: 35, sp: 35 },
        weightkg: 1.5,
        nfe: true,
        abilities: { 0: 'Leaf Guard' },
    },
    'Geodude-Alola': {
        types: ['Rock', 'Electric'],
        bs: { hp: 40, at: 80, df: 100, sa: 30, sd: 30, sp: 20 },
        weightkg: 20.3,
        nfe: true,
        abilities: { 0: 'Magnet Pull' },
        baseSpecies: 'Geodude',
    },
    'Golem-Alola': {
        types: ['Rock', 'Electric'],
        bs: { hp: 80, at: 120, df: 130, sa: 55, sd: 65, sp: 45 },
        weightkg: 316,
        abilities: { 0: 'Magnet Pull' },
        baseSpecies: 'Golem',
    },
    Golisopod: {
        types: ['Bug', 'Water'],
        bs: { hp: 75, at: 125, df: 140, sa: 60, sd: 90, sp: 40 },
        weightkg: 108,
        abilities: { 0: 'Emergency Exit' },
    },
    'Graveler-Alola': {
        types: ['Rock', 'Electric'],
        bs: { hp: 55, at: 95, df: 115, sa: 45, sd: 45, sp: 35 },
        weightkg: 110,
        nfe: true,
        abilities: { 0: 'Magnet Pull' },
        baseSpecies: 'Graveler',
    },
    'Grimer-Alola': {
        types: ['Poison', 'Dark'],
        bs: { hp: 80, at: 80, df: 50, sa: 40, sd: 50, sp: 25 },
        weightkg: 42,
        nfe: true,
        abilities: { 0: 'Poison Touch' },
        baseSpecies: 'Grimer',
    },
    'Greninja-Ash': {
        types: ['Water', 'Dark'],
        bs: { hp: 72, at: 145, df: 67, sa: 153, sd: 71, sp: 132 },
        weightkg: 40,
        gender: 'M',
        abilities: { 0: 'Battle Bond' },
        baseSpecies: 'Greninja',
    },
    'Greninja-Bond': {
        types: ['Water', 'Dark'],
        bs: { hp: 72, at: 95, df: 67, sa: 103, sd: 71, sp: 122 },
        weightkg: 40,
        gender: 'M',
        abilities: { 0: 'Battle Bond' },
        baseSpecies: 'Greninja',
    },
    Grubbin: {
        types: ['Bug'],
        bs: { hp: 47, at: 62, df: 45, sa: 55, sd: 45, sp: 46 },
        weightkg: 4.4,
        nfe: true,
        abilities: { 0: 'Swarm' },
    },
    Gumshoos: {
        types: ['Normal'],
        bs: { hp: 88, at: 110, df: 60, sa: 55, sd: 60, sp: 45 },
        weightkg: 14.2,
        abilities: { 0: 'Stakeout' },
        otherFormes: ['Gumshoos-Totem'],
    },
    'Gumshoos-Totem': {
        types: ['Normal'],
        bs: { hp: 88, at: 110, df: 60, sa: 55, sd: 60, sp: 45 },
        weightkg: 60,
        abilities: { 0: 'Adaptability' },
        baseSpecies: 'Gumshoos',
    },
    Guzzlord: {
        types: ['Dark', 'Dragon'],
        bs: { hp: 223, at: 101, df: 53, sa: 97, sd: 53, sp: 43 },
        weightkg: 888,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    'Hakamo-o': {
        types: ['Dragon', 'Fighting'],
        bs: { hp: 55, at: 75, df: 90, sa: 65, sd: 70, sp: 65 },
        weightkg: 47,
        nfe: true,
        abilities: { 0: 'Bulletproof' },
    },
    Incineroar: {
        types: ['Fire', 'Dark'],
        bs: { hp: 95, at: 115, df: 90, sa: 80, sd: 90, sp: 60 },
        weightkg: 83,
        abilities: { 0: 'Blaze' },
    },
    'Jangmo-o': {
        types: ['Dragon'],
        bs: { hp: 45, at: 55, df: 65, sa: 45, sd: 45, sp: 45 },
        weightkg: 29.7,
        nfe: true,
        abilities: { 0: 'Bulletproof' },
    },
    Justyke: {
        types: ['Steel', 'Ground'],
        bs: { hp: 72, at: 70, df: 56, sa: 83, sd: 68, sp: 30 },
        weightkg: 36.5,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Levitate' },
    },
    Jumbao: {
        types: ['Grass', 'Fairy'],
        bs: { hp: 92, at: 63, df: 97, sa: 124, sd: 104, sp: 96 },
        weightkg: 200,
        abilities: { 0: 'Trace' },
    },
    Kartana: {
        types: ['Grass', 'Steel'],
        bs: { hp: 59, at: 181, df: 131, sa: 59, sd: 31, sp: 109 },
        weightkg: 0.1,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    Komala: {
        types: ['Normal'],
        bs: { hp: 65, at: 115, df: 65, sa: 75, sd: 95, sp: 65 },
        weightkg: 19.9,
        abilities: { 0: 'Comatose' },
    },
    'Kommo-o': {
        types: ['Dragon', 'Fighting'],
        bs: { hp: 75, at: 110, df: 125, sa: 100, sd: 105, sp: 85 },
        weightkg: 78.2,
        abilities: { 0: 'Bulletproof' },
        otherFormes: ['Kommo-o-Totem'],
    },
    'Kommo-o-Totem': {
        types: ['Dragon', 'Fighting'],
        bs: { hp: 75, at: 110, df: 125, sa: 100, sd: 105, sp: 85 },
        weightkg: 207.5,
        abilities: { 0: 'Overcoat' },
        baseSpecies: 'Kommo-o',
    },
    Litten: {
        types: ['Fire'],
        bs: { hp: 45, at: 65, df: 40, sa: 60, sd: 40, sp: 70 },
        weightkg: 4.3,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Lunala: {
        types: ['Psychic', 'Ghost'],
        bs: { hp: 137, at: 113, df: 89, sa: 137, sd: 107, sp: 97 },
        weightkg: 120,
        gender: 'N',
        abilities: { 0: 'Shadow Shield' },
    },
    Lurantis: {
        types: ['Grass'],
        bs: { hp: 70, at: 105, df: 90, sa: 80, sd: 90, sp: 45 },
        weightkg: 18.5,
        abilities: { 0: 'Leaf Guard' },
        otherFormes: ['Lurantis-Totem'],
    },
    'Lurantis-Totem': {
        types: ['Grass'],
        bs: { hp: 70, at: 105, df: 90, sa: 80, sd: 90, sp: 45 },
        weightkg: 58,
        abilities: { 0: 'Leaf Guard' },
        baseSpecies: 'Lurantis',
    },
    Lycanroc: {
        types: ['Rock'],
        bs: { hp: 75, at: 115, df: 65, sa: 55, sd: 65, sp: 112 },
        weightkg: 25,
        abilities: { 0: 'Keen Eye' },
        otherFormes: ['Lycanroc-Dusk', 'Lycanroc-Midnight'],
    },
    'Lycanroc-Dusk': {
        types: ['Rock'],
        bs: { hp: 75, at: 117, df: 65, sa: 55, sd: 65, sp: 110 },
        weightkg: 25,
        abilities: { 0: 'Tough Claws' },
        baseSpecies: 'Lycanroc',
    },
    'Lycanroc-Midnight': {
        types: ['Rock'],
        bs: { hp: 85, at: 115, df: 75, sa: 55, sd: 75, sp: 82 },
        weightkg: 25,
        abilities: { 0: 'Keen Eye' },
        baseSpecies: 'Lycanroc',
    },
    Magearna: {
        types: ['Steel', 'Fairy'],
        bs: { hp: 80, at: 95, df: 115, sa: 130, sd: 115, sp: 65 },
        weightkg: 80.5,
        gender: 'N',
        abilities: { 0: 'Soul-Heart' },
    },
    Mareanie: {
        types: ['Poison', 'Water'],
        bs: { hp: 50, at: 53, df: 62, sa: 43, sd: 52, sp: 45 },
        weightkg: 8,
        nfe: true,
        abilities: { 0: 'Merciless' },
    },
    'Marowak-Alola': {
        types: ['Fire', 'Ghost'],
        bs: { hp: 60, at: 80, df: 110, sa: 50, sd: 80, sp: 45 },
        weightkg: 34,
        abilities: { 0: 'Cursed Body' },
        baseSpecies: 'Marowak',
    },
    'Marowak-Alola-Totem': {
        types: ['Fire', 'Ghost'],
        bs: { hp: 60, at: 80, df: 110, sa: 50, sd: 80, sp: 45 },
        weightkg: 98,
        abilities: { 0: 'Rock Head' },
        baseSpecies: 'Marowak',
    },
    Marshadow: {
        types: ['Fighting', 'Ghost'],
        bs: { hp: 90, at: 125, df: 80, sa: 90, sd: 90, sp: 125 },
        weightkg: 22.2,
        gender: 'N',
        abilities: { 0: 'Technician' },
    },
    Melmetal: {
        types: ['Steel'],
        bs: { hp: 135, at: 143, df: 143, sa: 80, sd: 65, sp: 34 },
        weightkg: 800,
        gender: 'N',
        abilities: { 0: 'Iron Fist' },
    },
    Meltan: {
        types: ['Steel'],
        bs: { hp: 46, at: 65, df: 65, sa: 55, sd: 35, sp: 34 },
        weightkg: 8,
        gender: 'N',
        abilities: { 0: 'Magnet Pull' },
    },
    'Meowth-Alola': {
        types: ['Dark'],
        bs: { hp: 40, at: 35, df: 35, sa: 50, sd: 40, sp: 90 },
        weightkg: 4.2,
        nfe: true,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Meowth',
    },
    Mimikyu: {
        types: ['Ghost', 'Fairy'],
        bs: { hp: 55, at: 90, df: 80, sa: 50, sd: 105, sp: 96 },
        weightkg: 0.7,
        abilities: { 0: 'Disguise' },
        otherFormes: ['Mimikyu-Busted', 'Mimikyu-Busted-Totem', 'Mimikyu-Totem'],
    },
    'Mimikyu-Busted': {
        types: ['Ghost', 'Fairy'],
        bs: { hp: 55, at: 90, df: 80, sa: 50, sd: 105, sp: 96 },
        weightkg: 0.7,
        abilities: { 0: 'Disguise' },
        baseSpecies: 'Mimikyu',
    },
    'Mimikyu-Busted-Totem': {
        types: ['Ghost', 'Fairy'],
        bs: { hp: 55, at: 90, df: 80, sa: 50, sd: 105, sp: 96 },
        weightkg: 2.8,
        abilities: { 0: 'Disguise' },
        baseSpecies: 'Mimikyu',
    },
    'Mimikyu-Totem': {
        types: ['Ghost', 'Fairy'],
        bs: { hp: 55, at: 90, df: 80, sa: 50, sd: 105, sp: 96 },
        weightkg: 2.8,
        abilities: { 0: 'Disguise' },
        baseSpecies: 'Mimikyu',
    },
    Minior: {
        types: ['Rock', 'Flying'],
        bs: { hp: 60, at: 100, df: 60, sa: 100, sd: 60, sp: 120 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Shields Down' },
        otherFormes: ['Minior-Meteor'],
    },
    'Minior-Meteor': {
        types: ['Rock', 'Flying'],
        bs: { hp: 60, at: 60, df: 100, sa: 60, sd: 100, sp: 60 },
        weightkg: 40,
        gender: 'N',
        abilities: { 0: 'Shields Down' },
        baseSpecies: 'Minior',
    },
    Morelull: {
        types: ['Grass', 'Fairy'],
        bs: { hp: 40, at: 35, df: 55, sa: 65, sd: 75, sp: 15 },
        weightkg: 1.5,
        nfe: true,
        abilities: { 0: 'Illuminate' },
    },
    Mudbray: {
        types: ['Ground'],
        bs: { hp: 70, at: 100, df: 70, sa: 45, sd: 55, sp: 45 },
        weightkg: 110,
        nfe: true,
        abilities: { 0: 'Own Tempo' },
    },
    Mudsdale: {
        types: ['Ground'],
        bs: { hp: 100, at: 125, df: 100, sa: 55, sd: 85, sp: 35 },
        weightkg: 920,
        abilities: { 0: 'Own Tempo' },
    },
    'Muk-Alola': {
        types: ['Poison', 'Dark'],
        bs: { hp: 105, at: 105, df: 75, sa: 65, sd: 100, sp: 50 },
        weightkg: 52,
        abilities: { 0: 'Poison Touch' },
        baseSpecies: 'Muk',
    },
    Mumbao: {
        types: ['Grass', 'Fairy'],
        bs: { hp: 55, at: 30, df: 64, sa: 87, sd: 73, sp: 66 },
        weightkg: 83,
        nfe: true,
        abilities: { 0: 'Trace' },
    },
    Naganadel: {
        types: ['Poison', 'Dragon'],
        bs: { hp: 73, at: 73, df: 73, sa: 127, sd: 73, sp: 121 },
        weightkg: 150,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    Necrozma: {
        types: ['Psychic'],
        bs: { hp: 97, at: 107, df: 101, sa: 127, sd: 89, sp: 79 },
        weightkg: 230,
        gender: 'N',
        abilities: { 0: 'Prism Armor' },
        otherFormes: ['Necrozma-Dawn-Wings', 'Necrozma-Dusk-Mane', 'Necrozma-Ultra'],
    },
    'Necrozma-Dawn-Wings': {
        types: ['Psychic', 'Ghost'],
        bs: { hp: 97, at: 113, df: 109, sa: 157, sd: 127, sp: 77 },
        weightkg: 350,
        gender: 'N',
        abilities: { 0: 'Prism Armor' },
        baseSpecies: 'Necrozma',
    },
    'Necrozma-Dusk-Mane': {
        types: ['Psychic', 'Steel'],
        bs: { hp: 97, at: 157, df: 127, sa: 113, sd: 109, sp: 77 },
        weightkg: 460,
        gender: 'N',
        abilities: { 0: 'Prism Armor' },
        baseSpecies: 'Necrozma',
    },
    'Necrozma-Ultra': {
        types: ['Psychic', 'Dragon'],
        bs: { hp: 97, at: 167, df: 97, sa: 167, sd: 97, sp: 129 },
        weightkg: 230,
        gender: 'N',
        abilities: { 0: 'Neuroforce' },
        baseSpecies: 'Necrozma',
    },
    Nihilego: {
        types: ['Rock', 'Poison'],
        bs: { hp: 109, at: 53, df: 47, sa: 127, sd: 131, sp: 103 },
        weightkg: 55.5,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    'Ninetales-Alola': {
        types: ['Ice', 'Fairy'],
        bs: { hp: 73, at: 67, df: 75, sa: 81, sd: 100, sp: 109 },
        weightkg: 19.9,
        abilities: { 0: 'Snow Cloak' },
        baseSpecies: 'Ninetales',
    },
    Oranguru: {
        types: ['Normal', 'Psychic'],
        bs: { hp: 90, at: 60, df: 80, sa: 90, sd: 110, sp: 60 },
        weightkg: 76,
        abilities: { 0: 'Inner Focus' },
    },
    Oricorio: {
        types: ['Fire', 'Flying'],
        bs: { hp: 75, at: 70, df: 70, sa: 98, sd: 70, sp: 93 },
        weightkg: 3.4,
        abilities: { 0: 'Dancer' },
        otherFormes: ['Oricorio-Pa\'u', 'Oricorio-Pom-Pom', 'Oricorio-Sensu'],
    },
    'Oricorio-Pa\'u': {
        types: ['Psychic', 'Flying'],
        bs: { hp: 75, at: 70, df: 70, sa: 98, sd: 70, sp: 93 },
        weightkg: 3.4,
        abilities: { 0: 'Dancer' },
        baseSpecies: 'Oricorio',
    },
    'Oricorio-Pom-Pom': {
        types: ['Electric', 'Flying'],
        bs: { hp: 75, at: 70, df: 70, sa: 98, sd: 70, sp: 93 },
        weightkg: 3.4,
        abilities: { 0: 'Dancer' },
        baseSpecies: 'Oricorio',
    },
    'Oricorio-Sensu': {
        types: ['Ghost', 'Flying'],
        bs: { hp: 75, at: 70, df: 70, sa: 98, sd: 70, sp: 93 },
        weightkg: 3.4,
        abilities: { 0: 'Dancer' },
        baseSpecies: 'Oricorio',
    },
    Pajantom: {
        types: ['Dragon', 'Ghost'],
        bs: { hp: 84, at: 133, df: 71, sa: 51, sd: 111, sp: 101 },
        weightkg: 3.1,
        abilities: { 0: 'Comatose' },
    },
    Palossand: {
        types: ['Ghost', 'Ground'],
        bs: { hp: 85, at: 75, df: 110, sa: 100, sd: 75, sp: 35 },
        weightkg: 250,
        abilities: { 0: 'Water Compaction' },
    },
    Passimian: {
        types: ['Fighting'],
        bs: { hp: 100, at: 120, df: 90, sa: 40, sd: 60, sp: 80 },
        weightkg: 82.8,
        abilities: { 0: 'Receiver' },
    },
    'Persian-Alola': {
        types: ['Dark'],
        bs: { hp: 65, at: 60, df: 60, sa: 75, sd: 65, sp: 115 },
        weightkg: 33,
        abilities: { 0: 'Fur Coat' },
        baseSpecies: 'Persian',
    },
    Pheromosa: {
        types: ['Bug', 'Fighting'],
        bs: { hp: 71, at: 137, df: 37, sa: 137, sd: 37, sp: 151 },
        weightkg: 25,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    'Pikachu-Alola': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Hoenn': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Kalos': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Original': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Partner': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Sinnoh': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Starter': {
        types: ['Electric'],
        bs: { hp: 45, at: 80, df: 50, sa: 75, sd: 60, sp: 120 },
        weightkg: 6,
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    'Pikachu-Unova': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    Pikipek: {
        types: ['Normal', 'Flying'],
        bs: { hp: 35, at: 75, df: 30, sa: 30, sd: 30, sp: 65 },
        weightkg: 1.2,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Poipole: {
        types: ['Poison'],
        bs: { hp: 67, at: 73, df: 67, sa: 73, sd: 67, sp: 73 },
        weightkg: 1.8,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Beast Boost' },
    },
    Popplio: {
        types: ['Water'],
        bs: { hp: 50, at: 54, df: 54, sa: 66, sd: 56, sp: 40 },
        weightkg: 7.5,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Primarina: {
        types: ['Water', 'Fairy'],
        bs: { hp: 80, at: 74, df: 74, sa: 126, sd: 116, sp: 60 },
        weightkg: 44,
        abilities: { 0: 'Torrent' },
    },
    Pyukumuku: {
        types: ['Water'],
        bs: { hp: 55, at: 60, df: 130, sa: 30, sd: 130, sp: 5 },
        weightkg: 1.2,
        abilities: { 0: 'Innards Out' },
    },
    'Raichu-Alola': {
        types: ['Electric', 'Psychic'],
        bs: { hp: 60, at: 85, df: 50, sa: 95, sd: 85, sp: 110 },
        weightkg: 21,
        abilities: { 0: 'Surge Surfer' },
        baseSpecies: 'Raichu',
    },
    'Raticate-Alola': {
        types: ['Dark', 'Normal'],
        bs: { hp: 75, at: 71, df: 70, sa: 40, sd: 80, sp: 77 },
        weightkg: 25.5,
        abilities: { 0: 'Gluttony' },
        baseSpecies: 'Raticate',
    },
    'Raticate-Alola-Totem': {
        types: ['Dark', 'Normal'],
        bs: { hp: 75, at: 71, df: 70, sa: 40, sd: 80, sp: 77 },
        weightkg: 105,
        abilities: { 0: 'Thick Fat' },
        baseSpecies: 'Raticate',
    },
    'Rattata-Alola': {
        types: ['Dark', 'Normal'],
        bs: { hp: 30, at: 56, df: 35, sa: 25, sd: 35, sp: 72 },
        weightkg: 3.8,
        nfe: true,
        abilities: { 0: 'Gluttony' },
        baseSpecies: 'Rattata',
    },
    Ribombee: {
        types: ['Bug', 'Fairy'],
        bs: { hp: 60, at: 55, df: 60, sa: 95, sd: 70, sp: 124 },
        weightkg: 0.5,
        abilities: { 0: 'Honey Gather' },
        otherFormes: ['Ribombee-Totem'],
    },
    'Ribombee-Totem': {
        types: ['Bug', 'Fairy'],
        bs: { hp: 60, at: 55, df: 60, sa: 95, sd: 70, sp: 124 },
        weightkg: 2,
        abilities: { 0: 'Sweet Veil' },
        baseSpecies: 'Ribombee',
    },
    Rockruff: {
        types: ['Rock'],
        bs: { hp: 45, at: 65, df: 40, sa: 30, sd: 40, sp: 60 },
        weightkg: 9.2,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
        otherFormes: ['Rockruff-Dusk'],
    },
    'Rockruff-Dusk': {
        types: ['Rock'],
        bs: { hp: 45, at: 65, df: 40, sa: 30, sd: 40, sp: 60 },
        weightkg: 9.2,
        nfe: true,
        abilities: { 0: 'Own Tempo' },
        baseSpecies: 'Rockruff',
    },
    Rowlet: {
        types: ['Grass', 'Flying'],
        bs: { hp: 68, at: 55, df: 55, sa: 50, sd: 50, sp: 42 },
        weightkg: 1.5,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Salandit: {
        types: ['Poison', 'Fire'],
        bs: { hp: 48, at: 44, df: 40, sa: 71, sd: 40, sp: 77 },
        weightkg: 4.8,
        nfe: true,
        abilities: { 0: 'Corrosion' },
    },
    Salazzle: {
        types: ['Poison', 'Fire'],
        bs: { hp: 68, at: 64, df: 60, sa: 111, sd: 60, sp: 117 },
        weightkg: 22.2,
        gender: 'F',
        abilities: { 0: 'Corrosion' },
        otherFormes: ['Salazzle-Totem'],
    },
    'Salazzle-Totem': {
        types: ['Poison', 'Fire'],
        bs: { hp: 68, at: 64, df: 60, sa: 111, sd: 60, sp: 117 },
        weightkg: 81,
        gender: 'F',
        abilities: { 0: 'Corrosion' },
        baseSpecies: 'Salazzle',
    },
    'Sandshrew-Alola': {
        types: ['Ice', 'Steel'],
        bs: { hp: 50, at: 75, df: 90, sa: 10, sd: 35, sp: 40 },
        weightkg: 40,
        nfe: true,
        abilities: { 0: 'Snow Cloak' },
        baseSpecies: 'Sandshrew',
    },
    'Sandslash-Alola': {
        types: ['Ice', 'Steel'],
        bs: { hp: 75, at: 100, df: 120, sa: 25, sd: 65, sp: 65 },
        weightkg: 55,
        abilities: { 0: 'Snow Cloak' },
        baseSpecies: 'Sandslash',
    },
    Sandygast: {
        types: ['Ghost', 'Ground'],
        bs: { hp: 55, at: 55, df: 80, sa: 70, sd: 45, sp: 15 },
        weightkg: 70,
        nfe: true,
        abilities: { 0: 'Water Compaction' },
    },
    Shiinotic: {
        types: ['Grass', 'Fairy'],
        bs: { hp: 60, at: 45, df: 80, sa: 90, sd: 100, sp: 30 },
        weightkg: 11.5,
        abilities: { 0: 'Illuminate' },
    },
    Silvally: {
        types: ['Normal'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        otherFormes: [
            'Silvally-Bug',
            'Silvally-Dark',
            'Silvally-Dragon',
            'Silvally-Electric',
            'Silvally-Fairy',
            'Silvally-Fighting',
            'Silvally-Fire',
            'Silvally-Flying',
            'Silvally-Ghost',
            'Silvally-Grass',
            'Silvally-Ground',
            'Silvally-Ice',
            'Silvally-Poison',
            'Silvally-Psychic',
            'Silvally-Rock',
            'Silvally-Steel',
            'Silvally-Water',
        ],
    },
    'Silvally-Bug': {
        types: ['Bug'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Dark': {
        types: ['Dark'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Dragon': {
        types: ['Dragon'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Electric': {
        types: ['Electric'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Fairy': {
        types: ['Fairy'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Fighting': {
        types: ['Fighting'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Fire': {
        types: ['Fire'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Flying': {
        types: ['Flying'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Ghost': {
        types: ['Ghost'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Grass': {
        types: ['Grass'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Ground': {
        types: ['Ground'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Ice': {
        types: ['Ice'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Poison': {
        types: ['Poison'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Psychic': {
        types: ['Psychic'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Rock': {
        types: ['Rock'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Steel': {
        types: ['Steel'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    'Silvally-Water': {
        types: ['Water'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 95 },
        weightkg: 100.5,
        gender: 'N',
        abilities: { 0: 'RKS System' },
        baseSpecies: 'Silvally',
    },
    Smogecko: {
        types: ['Fire'],
        bs: { hp: 48, at: 66, df: 43, sa: 58, sd: 48, sp: 56 },
        weightkg: 8.5,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Smoguana: {
        types: ['Fire', 'Ground'],
        bs: { hp: 68, at: 86, df: 53, sa: 68, sd: 68, sp: 76 },
        weightkg: 22.2,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Smokomodo: {
        types: ['Fire', 'Ground'],
        bs: { hp: 88, at: 116, df: 67, sa: 88, sd: 78, sp: 97 },
        weightkg: 205,
        abilities: { 0: 'Blaze' },
    },
    Snaelstrom: {
        types: ['Water', 'Bug'],
        bs: { hp: 91, at: 94, df: 110, sa: 80, sd: 97, sp: 63 },
        weightkg: 120,
        abilities: { 0: 'Torrent' },
    },
    Solgaleo: {
        types: ['Psychic', 'Steel'],
        bs: { hp: 137, at: 137, df: 107, sa: 113, sd: 89, sp: 97 },
        weightkg: 230,
        gender: 'N',
        abilities: { 0: 'Full Metal Body' },
    },
    Stakataka: {
        types: ['Rock', 'Steel'],
        bs: { hp: 61, at: 131, df: 211, sa: 53, sd: 101, sp: 13 },
        weightkg: 820,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    Steenee: {
        types: ['Grass'],
        bs: { hp: 52, at: 40, df: 48, sa: 40, sd: 48, sp: 62 },
        weightkg: 8.2,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Leaf Guard' },
    },
    Stufful: {
        types: ['Normal', 'Fighting'],
        bs: { hp: 70, at: 75, df: 50, sa: 45, sd: 50, sp: 50 },
        weightkg: 6.8,
        nfe: true,
        abilities: { 0: 'Fluffy' },
    },
    Swirlpool: {
        types: ['Water'],
        bs: { hp: 61, at: 49, df: 70, sa: 50, sd: 62, sp: 28 },
        weightkg: 7,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    'Tapu Bulu': {
        types: ['Grass', 'Fairy'],
        bs: { hp: 70, at: 130, df: 115, sa: 85, sd: 95, sp: 75 },
        weightkg: 45.5,
        gender: 'N',
        abilities: { 0: 'Grassy Surge' },
    },
    'Tapu Fini': {
        types: ['Water', 'Fairy'],
        bs: { hp: 70, at: 75, df: 115, sa: 95, sd: 130, sp: 85 },
        weightkg: 21.2,
        gender: 'N',
        abilities: { 0: 'Misty Surge' },
    },
    'Tapu Koko': {
        types: ['Electric', 'Fairy'],
        bs: { hp: 70, at: 115, df: 85, sa: 95, sd: 75, sp: 130 },
        weightkg: 20.5,
        gender: 'N',
        abilities: { 0: 'Electric Surge' },
    },
    'Tapu Lele': {
        types: ['Psychic', 'Fairy'],
        bs: { hp: 70, at: 85, df: 75, sa: 130, sd: 115, sp: 95 },
        weightkg: 18.6,
        gender: 'N',
        abilities: { 0: 'Psychic Surge' },
    },
    Togedemaru: {
        types: ['Electric', 'Steel'],
        bs: { hp: 65, at: 98, df: 63, sa: 40, sd: 73, sp: 96 },
        weightkg: 3.3,
        abilities: { 0: 'Iron Barbs' },
        otherFormes: ['Togedemaru-Totem'],
    },
    'Togedemaru-Totem': {
        types: ['Electric', 'Steel'],
        bs: { hp: 65, at: 98, df: 63, sa: 40, sd: 73, sp: 96 },
        weightkg: 13,
        abilities: { 0: 'Sturdy' },
        baseSpecies: 'Togedemaru',
    },
    Torracat: {
        types: ['Fire'],
        bs: { hp: 65, at: 85, df: 50, sa: 80, sd: 50, sp: 90 },
        weightkg: 25,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Toucannon: {
        types: ['Normal', 'Flying'],
        bs: { hp: 80, at: 120, df: 75, sa: 75, sd: 75, sp: 60 },
        weightkg: 26,
        abilities: { 0: 'Keen Eye' },
    },
    Toxapex: {
        types: ['Poison', 'Water'],
        bs: { hp: 50, at: 63, df: 152, sa: 53, sd: 142, sp: 35 },
        weightkg: 14.5,
        abilities: { 0: 'Merciless' },
    },
    Trumbeak: {
        types: ['Normal', 'Flying'],
        bs: { hp: 55, at: 85, df: 50, sa: 40, sd: 50, sp: 75 },
        weightkg: 14.8,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Tsareena: {
        types: ['Grass'],
        bs: { hp: 72, at: 120, df: 98, sa: 50, sd: 98, sp: 72 },
        weightkg: 21.4,
        gender: 'F',
        abilities: { 0: 'Leaf Guard' },
    },
    Turtonator: {
        types: ['Fire', 'Dragon'],
        bs: { hp: 60, at: 78, df: 135, sa: 91, sd: 85, sp: 36 },
        weightkg: 212,
        abilities: { 0: 'Shell Armor' },
    },
    'Type: Null': {
        types: ['Normal'],
        bs: { hp: 95, at: 95, df: 95, sa: 95, sd: 95, sp: 59 },
        weightkg: 120.5,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Battle Armor' },
    },
    Vikavolt: {
        types: ['Bug', 'Electric'],
        bs: { hp: 77, at: 70, df: 90, sa: 145, sd: 75, sp: 43 },
        weightkg: 45,
        abilities: { 0: 'Levitate' },
        otherFormes: ['Vikavolt-Totem'],
    },
    'Vikavolt-Totem': {
        types: ['Bug', 'Electric'],
        bs: { hp: 77, at: 70, df: 90, sa: 145, sd: 75, sp: 43 },
        weightkg: 147.5,
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Vikavolt',
    },
    'Vulpix-Alola': {
        types: ['Ice'],
        bs: { hp: 38, at: 41, df: 40, sa: 50, sd: 65, sp: 65 },
        weightkg: 9.9,
        nfe: true,
        abilities: { 0: 'Snow Cloak' },
        baseSpecies: 'Vulpix',
    },
    Wimpod: {
        types: ['Bug', 'Water'],
        bs: { hp: 25, at: 35, df: 40, sa: 20, sd: 30, sp: 80 },
        weightkg: 12,
        nfe: true,
        abilities: { 0: 'Wimp Out' },
    },
    Wishiwashi: {
        types: ['Water'],
        bs: { hp: 45, at: 20, df: 20, sa: 25, sd: 25, sp: 40 },
        weightkg: 0.3,
        abilities: { 0: 'Schooling' },
        otherFormes: ['Wishiwashi-School'],
    },
    'Wishiwashi-School': {
        types: ['Water'],
        bs: { hp: 45, at: 140, df: 130, sa: 140, sd: 135, sp: 30 },
        weightkg: 78.6,
        abilities: { 0: 'Schooling' },
        baseSpecies: 'Wishiwashi',
    },
    Xurkitree: {
        types: ['Electric'],
        bs: { hp: 83, at: 89, df: 71, sa: 173, sd: 71, sp: 83 },
        weightkg: 100,
        gender: 'N',
        abilities: { 0: 'Beast Boost' },
    },
    Yungoos: {
        types: ['Normal'],
        bs: { hp: 48, at: 70, df: 30, sa: 30, sd: 30, sp: 45 },
        weightkg: 6,
        nfe: true,
        abilities: { 0: 'Stakeout' },
    },
    Zeraora: {
        types: ['Electric'],
        bs: { hp: 88, at: 112, df: 75, sa: 102, sd: 80, sp: 143 },
        weightkg: 44.5,
        gender: 'N',
        abilities: { 0: 'Volt Absorb' },
    },
    'Zygarde-10%': {
        types: ['Dragon', 'Ground'],
        bs: { hp: 54, at: 100, df: 71, sa: 61, sd: 85, sp: 115 },
        weightkg: 33.5,
        gender: 'N',
        abilities: { 0: 'Aura Break' },
        baseSpecies: 'Zygarde',
    },
    'Zygarde-Complete': {
        types: ['Dragon', 'Ground'],
        bs: { hp: 216, at: 100, df: 121, sa: 91, sd: 95, sp: 85 },
        weightkg: 610,
        gender: 'N',
        abilities: { 0: 'Power Construct' },
        baseSpecies: 'Zygarde',
    },
};
const SM = (0, util_1.extend)(true, {}, XY, SM_PATCH);
delete SM['Pikachu-Cosplay'];
delete SM['Pikachu-Belle'];
delete SM['Pikachu-Libre'];
delete SM['Pikachu-PhD'];
delete SM['Pikachu-Pop-Star'];
delete SM['Pikachu-Rock-Star'];
const SS_PATCH = {
    'Aegislash-Blade': { bs: { at: 140, sa: 140 } },
    'Aegislash-Both': { bs: { at: 140, df: 140, sa: 140, sd: 140 } },
    'Aegislash-Shield': { bs: { df: 140, sd: 140 } },
    Articuno: { otherFormes: ['Articuno-Galar'] },
    Blastoise: { canGigantamax: 'G-Max Cannonade' },
    Butterfree: { canGigantamax: 'G-Max Befuddle' },
    Charizard: { canGigantamax: 'G-Max Wildfire' },
    Corsola: { otherFormes: ['Corsola-Galar'] },
    Darmanitan: {
        otherFormes: ['Darmanitan-Galar', 'Darmanitan-Galar-Zen', 'Darmanitan-Zen'],
    },
    Darumaka: { otherFormes: ['Darumaka-Galar'] },
    Eevee: { canGigantamax: 'G-Max Cuddle' },
    Equilibra: { bs: { sa: 133 } },
    'Farfetch\u2019d': { otherFormes: ['Farfetch\u2019d-Galar'] },
    Garbodor: { canGigantamax: 'G-Max Malodor' },
    Gengar: { canGigantamax: 'G-Max Terror' },
    Kingler: { canGigantamax: 'G-Max Foam Burst' },
    Lapras: { canGigantamax: 'G-Max Resonance' },
    Linoone: { otherFormes: ['Linoone-Galar'] },
    Machamp: { canGigantamax: 'G-Max Chi Strike' },
    Magearna: { otherFormes: ['Magearna-Original'] },
    Melmetal: { canGigantamax: 'G-Max Meltdown' },
    Meowth: { canGigantamax: 'G-Max Gold Rush', otherFormes: ['Meowth-Alola', 'Meowth-Galar'] },
    Moltres: { otherFormes: ['Moltres-Galar'] },
    'Mr. Mime': { otherFormes: ['Mr. Mime-Galar'] },
    Pikachu: {
        canGigantamax: 'G-Max Volt Crash',
        otherFormes: [
            'Pikachu-Alola',
            'Pikachu-Hoenn',
            'Pikachu-Kalos',
            'Pikachu-Original',
            'Pikachu-Partner',
            'Pikachu-Sinnoh',
            'Pikachu-Unova',
            'Pikachu-World',
        ],
    },
    Ponyta: { otherFormes: ['Ponyta-Galar'] },
    Pyroak: { bs: { sa: 70, sd: 65 } },
    Rapidash: { otherFormes: ['Rapidash-Galar'] },
    Slowbro: { otherFormes: ['Slowbro-Galar', 'Slowbro-Mega'] },
    Slowking: { otherFormes: ['Slowking-Galar'] },
    Slowpoke: { otherFormes: ['Slowpoke-Galar'] },
    Snorlax: { canGigantamax: 'G-Max Replenish' },
    Stunfisk: { otherFormes: ['Stunfisk-Galar'] },
    Venusaur: { canGigantamax: 'G-Max Vine Lash' },
    Voodoom: { bs: { sa: 130 } },
    Weezing: { otherFormes: ['Weezing-Galar'] },
    Yamask: { otherFormes: ['Yamask-Galar'] },
    Zapdos: { otherFormes: ['Zapdos-Galar'] },
    Zigzagoon: { otherFormes: ['Zigzagoon-Galar'] },
    Alcremie: {
        types: ['Fairy'],
        bs: { hp: 65, at: 60, df: 75, sa: 110, sd: 121, sp: 64 },
        weightkg: 0.5,
        gender: 'F',
        abilities: { 0: 'Sweet Veil' },
        canGigantamax: 'G-Max Finale',
    },
    Appletun: {
        types: ['Grass', 'Dragon'],
        bs: { hp: 110, at: 85, df: 80, sa: 100, sd: 80, sp: 30 },
        weightkg: 13,
        abilities: { 0: 'Ripen' },
        canGigantamax: 'G-Max Sweetness',
    },
    Applin: {
        types: ['Grass', 'Dragon'],
        bs: { hp: 40, at: 40, df: 80, sa: 40, sd: 40, sp: 20 },
        weightkg: 0.5,
        nfe: true,
        abilities: { 0: 'Ripen' },
    },
    Arctovish: {
        types: ['Water', 'Ice'],
        bs: { hp: 90, at: 90, df: 100, sa: 80, sd: 90, sp: 55 },
        weightkg: 175,
        gender: 'N',
        abilities: { 0: 'Water Absorb' },
    },
    Arctozolt: {
        types: ['Electric', 'Ice'],
        bs: { hp: 90, at: 100, df: 90, sa: 90, sd: 80, sp: 55 },
        weightkg: 150,
        gender: 'N',
        abilities: { 0: 'Volt Absorb' },
    },
    Arrokuda: {
        types: ['Water'],
        bs: { hp: 41, at: 63, df: 40, sa: 40, sd: 30, sp: 66 },
        weightkg: 1,
        nfe: true,
        abilities: { 0: 'Swift Swim' },
    },
    'Articuno-Galar': {
        types: ['Psychic', 'Flying'],
        bs: { hp: 90, at: 85, df: 85, sa: 125, sd: 100, sp: 95 },
        weightkg: 50.9,
        gender: 'N',
        abilities: { 0: 'Competitive' },
        baseSpecies: 'Articuno',
    },
    Astrolotl: {
        types: ['Fire', 'Dragon'],
        bs: { hp: 108, at: 108, df: 74, sa: 92, sd: 64, sp: 114 },
        weightkg: 50,
        abilities: { 0: 'Regenerator' },
    },
    Barraskewda: {
        types: ['Water'],
        bs: { hp: 61, at: 123, df: 60, sa: 60, sd: 50, sp: 136 },
        weightkg: 30,
        abilities: { 0: 'Swift Swim' },
    },
    Blipbug: {
        types: ['Bug'],
        bs: { hp: 25, at: 20, df: 20, sa: 25, sd: 45, sp: 45 },
        weightkg: 8,
        nfe: true,
        abilities: { 0: 'Swarm' },
    },
    Boltund: {
        types: ['Electric'],
        bs: { hp: 69, at: 90, df: 60, sa: 90, sd: 60, sp: 121 },
        weightkg: 34,
        abilities: { 0: 'Strong Jaw' },
    },
    Calyrex: {
        types: ['Psychic', 'Grass'],
        bs: { hp: 100, at: 80, df: 80, sa: 80, sd: 80, sp: 80 },
        weightkg: 7.7,
        gender: 'N',
        abilities: { 0: 'Unnerve' },
        otherFormes: ['Calyrex-Ice', 'Calyrex-Shadow'],
    },
    'Calyrex-Ice': {
        types: ['Psychic', 'Ice'],
        bs: { hp: 100, at: 165, df: 150, sa: 85, sd: 130, sp: 50 },
        weightkg: 809.1,
        gender: 'N',
        abilities: { 0: 'As One (Glastrier)' },
        baseSpecies: 'Calyrex',
    },
    'Calyrex-Shadow': {
        types: ['Psychic', 'Ghost'],
        bs: { hp: 100, at: 85, df: 80, sa: 165, sd: 100, sp: 150 },
        weightkg: 53.6,
        gender: 'N',
        abilities: { 0: 'As One (Spectrier)' },
        baseSpecies: 'Calyrex',
    },
    Carkol: {
        types: ['Rock', 'Fire'],
        bs: { hp: 80, at: 60, df: 90, sa: 60, sd: 70, sp: 50 },
        weightkg: 78,
        nfe: true,
        abilities: { 0: 'Steam Engine' },
    },
    Centiskorch: {
        types: ['Fire', 'Bug'],
        bs: { hp: 100, at: 115, df: 65, sa: 90, sd: 90, sp: 65 },
        weightkg: 120,
        abilities: { 0: 'Flash Fire' },
        canGigantamax: 'G-Max Centiferno',
    },
    Chewtle: {
        types: ['Water'],
        bs: { hp: 50, at: 64, df: 50, sa: 38, sd: 38, sp: 44 },
        weightkg: 8.5,
        nfe: true,
        abilities: { 0: 'Strong Jaw' },
    },
    Chromera: {
        types: ['Dark', 'Normal'],
        bs: { hp: 85, at: 85, df: 115, sa: 115, sd: 100, sp: 100 },
        weightkg: 215,
        gender: 'N',
        abilities: { 0: 'Color Change' },
    },
    Cinderace: {
        types: ['Fire'],
        bs: { hp: 80, at: 116, df: 75, sa: 65, sd: 75, sp: 119 },
        weightkg: 33,
        abilities: { 0: 'Blaze' },
        canGigantamax: 'G-Max Fireball',
    },
    Clobbopus: {
        types: ['Fighting'],
        bs: { hp: 50, at: 68, df: 60, sa: 50, sd: 50, sp: 32 },
        weightkg: 4,
        nfe: true,
        abilities: { 0: 'Limber' },
    },
    Coalossal: {
        types: ['Rock', 'Fire'],
        bs: { hp: 110, at: 80, df: 120, sa: 80, sd: 90, sp: 30 },
        weightkg: 310.5,
        abilities: { 0: 'Steam Engine' },
        canGigantamax: 'G-Max Volcalith',
    },
    Copperajah: {
        types: ['Steel'],
        bs: { hp: 122, at: 130, df: 69, sa: 80, sd: 69, sp: 30 },
        weightkg: 650,
        abilities: { 0: 'Sheer Force' },
        canGigantamax: 'G-Max Steelsurge',
    },
    'Corsola-Galar': {
        types: ['Ghost'],
        bs: { hp: 60, at: 55, df: 100, sa: 65, sd: 100, sp: 30 },
        weightkg: 0.5,
        nfe: true,
        abilities: { 0: 'Weak Armor' },
        baseSpecies: 'Corsola',
    },
    Corviknight: {
        types: ['Flying', 'Steel'],
        bs: { hp: 98, at: 87, df: 105, sa: 53, sd: 85, sp: 67 },
        weightkg: 75,
        abilities: { 0: 'Pressure' },
        canGigantamax: 'G-Max Wind Rage',
    },
    Corvisquire: {
        types: ['Flying'],
        bs: { hp: 68, at: 67, df: 55, sa: 43, sd: 55, sp: 77 },
        weightkg: 16,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Cramorant: {
        types: ['Flying', 'Water'],
        bs: { hp: 70, at: 85, df: 55, sa: 85, sd: 95, sp: 85 },
        weightkg: 18,
        abilities: { 0: 'Gulp Missile' },
        otherFormes: ['Cramorant-Gorging', 'Cramorant-Gulping'],
    },
    'Cramorant-Gorging': {
        types: ['Flying', 'Water'],
        bs: { hp: 70, at: 85, df: 55, sa: 85, sd: 95, sp: 85 },
        weightkg: 18,
        abilities: { 0: 'Gulp Missile' },
        baseSpecies: 'Cramorant',
    },
    'Cramorant-Gulping': {
        types: ['Flying', 'Water'],
        bs: { hp: 70, at: 85, df: 55, sa: 85, sd: 95, sp: 85 },
        weightkg: 18,
        abilities: { 0: 'Gulp Missile' },
        baseSpecies: 'Cramorant',
    },
    Cufant: {
        types: ['Steel'],
        bs: { hp: 72, at: 80, df: 49, sa: 40, sd: 49, sp: 40 },
        weightkg: 100,
        nfe: true,
        abilities: { 0: 'Sheer Force' },
    },
    Cursola: {
        types: ['Ghost'],
        bs: { hp: 60, at: 95, df: 50, sa: 145, sd: 130, sp: 30 },
        weightkg: 0.4,
        abilities: { 0: 'Weak Armor' },
    },
    'Darmanitan-Galar': {
        types: ['Ice'],
        bs: { hp: 105, at: 140, df: 55, sa: 30, sd: 55, sp: 95 },
        weightkg: 120,
        abilities: { 0: 'Gorilla Tactics' },
        baseSpecies: 'Darmanitan',
    },
    'Darmanitan-Galar-Zen': {
        types: ['Ice', 'Fire'],
        bs: { hp: 105, at: 160, df: 55, sa: 30, sd: 55, sp: 135 },
        weightkg: 120,
        abilities: { 0: 'Zen Mode' },
        baseSpecies: 'Darmanitan',
    },
    'Darumaka-Galar': {
        types: ['Ice'],
        bs: { hp: 70, at: 90, df: 45, sa: 15, sd: 45, sp: 50 },
        weightkg: 40,
        nfe: true,
        abilities: { 0: 'Hustle' },
        baseSpecies: 'Darumaka',
    },
    Dottler: {
        types: ['Bug', 'Psychic'],
        bs: { hp: 50, at: 35, df: 80, sa: 50, sd: 90, sp: 30 },
        weightkg: 19.5,
        nfe: true,
        abilities: { 0: 'Swarm' },
    },
    Dracovish: {
        types: ['Water', 'Dragon'],
        bs: { hp: 90, at: 90, df: 100, sa: 70, sd: 80, sp: 75 },
        weightkg: 215,
        gender: 'N',
        abilities: { 0: 'Water Absorb' },
    },
    Dracozolt: {
        types: ['Electric', 'Dragon'],
        bs: { hp: 90, at: 100, df: 90, sa: 80, sd: 70, sp: 75 },
        weightkg: 190,
        gender: 'N',
        abilities: { 0: 'Volt Absorb' },
    },
    Dragapult: {
        types: ['Dragon', 'Ghost'],
        bs: { hp: 88, at: 120, df: 75, sa: 100, sd: 75, sp: 142 },
        weightkg: 50,
        abilities: { 0: 'Clear Body' },
    },
    Drakloak: {
        types: ['Dragon', 'Ghost'],
        bs: { hp: 68, at: 80, df: 50, sa: 60, sd: 50, sp: 102 },
        weightkg: 11,
        nfe: true,
        abilities: { 0: 'Clear Body' },
    },
    Drednaw: {
        types: ['Water', 'Rock'],
        bs: { hp: 90, at: 115, df: 90, sa: 48, sd: 68, sp: 74 },
        weightkg: 115.5,
        abilities: { 0: 'Strong Jaw' },
        canGigantamax: 'G-Max Stonesurge',
    },
    Dreepy: {
        types: ['Dragon', 'Ghost'],
        bs: { hp: 28, at: 60, df: 30, sa: 40, sd: 30, sp: 82 },
        weightkg: 2,
        nfe: true,
        abilities: { 0: 'Clear Body' },
    },
    Drizzile: {
        types: ['Water'],
        bs: { hp: 65, at: 60, df: 55, sa: 95, sd: 55, sp: 90 },
        weightkg: 11.5,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Dubwool: {
        types: ['Normal'],
        bs: { hp: 72, at: 80, df: 100, sa: 60, sd: 90, sp: 88 },
        weightkg: 43,
        abilities: { 0: 'Fluffy' },
    },
    Duraludon: {
        types: ['Steel', 'Dragon'],
        bs: { hp: 70, at: 95, df: 115, sa: 120, sd: 50, sp: 85 },
        weightkg: 40,
        abilities: { 0: 'Light Metal' },
        canGigantamax: 'G-Max Depletion',
    },
    Eiscue: {
        types: ['Ice'],
        bs: { hp: 75, at: 80, df: 110, sa: 65, sd: 90, sp: 50 },
        weightkg: 89,
        abilities: { 0: 'Ice Face' },
        otherFormes: ['Eiscue-Noice'],
    },
    'Eiscue-Noice': {
        types: ['Ice'],
        bs: { hp: 75, at: 80, df: 70, sa: 65, sd: 50, sp: 130 },
        weightkg: 89,
        abilities: { 0: 'Ice Face' },
        baseSpecies: 'Eiscue',
    },
    Eldegoss: {
        types: ['Grass'],
        bs: { hp: 60, at: 50, df: 90, sa: 80, sd: 120, sp: 60 },
        weightkg: 2.5,
        abilities: { 0: 'Cotton Down' },
    },
    Eternatus: {
        types: ['Poison', 'Dragon'],
        bs: { hp: 140, at: 85, df: 95, sa: 145, sd: 95, sp: 130 },
        weightkg: 950,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        otherFormes: ['Eternatus-Eternamax'],
    },
    'Eternatus-Eternamax': {
        types: ['Poison', 'Dragon'],
        bs: { hp: 255, at: 115, df: 250, sa: 125, sd: 250, sp: 130 },
        weightkg: 0,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        baseSpecies: 'Eternatus',
    },
    Falinks: {
        types: ['Fighting'],
        bs: { hp: 65, at: 100, df: 100, sa: 70, sd: 60, sp: 75 },
        weightkg: 62,
        gender: 'N',
        abilities: { 0: 'Battle Armor' },
    },
    'Farfetch\u2019d-Galar': {
        types: ['Fighting'],
        bs: { hp: 52, at: 95, df: 55, sa: 58, sd: 62, sp: 55 },
        weightkg: 42,
        nfe: true,
        abilities: { 0: 'Steadfast' },
        baseSpecies: 'Farfetch\u2019d',
    },
    Flapple: {
        types: ['Grass', 'Dragon'],
        bs: { hp: 70, at: 110, df: 80, sa: 95, sd: 60, sp: 70 },
        weightkg: 1,
        abilities: { 0: 'Ripen' },
        canGigantamax: 'G-Max Tartness',
    },
    Frosmoth: {
        types: ['Ice', 'Bug'],
        bs: { hp: 70, at: 65, df: 60, sa: 125, sd: 90, sp: 65 },
        weightkg: 42,
        abilities: { 0: 'Shield Dust' },
    },
    Glastrier: {
        types: ['Ice'],
        bs: { hp: 100, at: 145, df: 130, sa: 65, sd: 110, sp: 30 },
        weightkg: 800,
        gender: 'N',
        abilities: { 0: 'Chilling Neigh' },
    },
    Gossifleur: {
        types: ['Grass'],
        bs: { hp: 40, at: 40, df: 60, sa: 40, sd: 60, sp: 10 },
        weightkg: 2.2,
        nfe: true,
        abilities: { 0: 'Cotton Down' },
    },
    Grapploct: {
        types: ['Fighting'],
        bs: { hp: 80, at: 118, df: 90, sa: 70, sd: 80, sp: 42 },
        weightkg: 39,
        abilities: { 0: 'Limber' },
    },
    Greedent: {
        types: ['Normal'],
        bs: { hp: 120, at: 95, df: 95, sa: 55, sd: 75, sp: 20 },
        weightkg: 6,
        abilities: { 0: 'Cheek Pouch' },
    },
    Grimmsnarl: {
        types: ['Dark', 'Fairy'],
        bs: { hp: 95, at: 120, df: 65, sa: 95, sd: 75, sp: 60 },
        weightkg: 61,
        gender: 'M',
        abilities: { 0: 'Prankster' },
        canGigantamax: 'G-Max Snooze',
    },
    Grookey: {
        types: ['Grass'],
        bs: { hp: 50, at: 65, df: 50, sa: 40, sd: 40, sp: 65 },
        weightkg: 5,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Hatenna: {
        types: ['Psychic'],
        bs: { hp: 42, at: 30, df: 45, sa: 56, sd: 53, sp: 39 },
        weightkg: 3.4,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Healer' },
    },
    Hatterene: {
        types: ['Psychic', 'Fairy'],
        bs: { hp: 57, at: 90, df: 95, sa: 136, sd: 103, sp: 29 },
        weightkg: 5.1,
        gender: 'F',
        abilities: { 0: 'Healer' },
        canGigantamax: 'G-Max Smite',
    },
    Hattrem: {
        types: ['Psychic'],
        bs: { hp: 57, at: 40, df: 65, sa: 86, sd: 73, sp: 49 },
        weightkg: 4.8,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Healer' },
    },
    Impidimp: {
        types: ['Dark', 'Fairy'],
        bs: { hp: 45, at: 45, df: 30, sa: 55, sd: 40, sp: 50 },
        weightkg: 5.5,
        gender: 'M',
        nfe: true,
        abilities: { 0: 'Prankster' },
    },
    Indeedee: {
        types: ['Psychic', 'Normal'],
        bs: { hp: 60, at: 65, df: 55, sa: 105, sd: 95, sp: 95 },
        weightkg: 28,
        gender: 'M',
        abilities: { 0: 'Inner Focus' },
        otherFormes: ['Indeedee-F'],
    },
    'Indeedee-F': {
        types: ['Psychic', 'Normal'],
        bs: { hp: 70, at: 55, df: 65, sa: 95, sd: 105, sp: 85 },
        weightkg: 28,
        gender: 'F',
        abilities: { 0: 'Own Tempo' },
        baseSpecies: 'Indeedee',
    },
    Inteleon: {
        types: ['Water'],
        bs: { hp: 70, at: 85, df: 65, sa: 125, sd: 65, sp: 120 },
        weightkg: 45.2,
        abilities: { 0: 'Torrent' },
        canGigantamax: 'G-Max Hydrosnipe',
    },
    'Kubfu': {
        types: ['Fighting'],
        bs: { hp: 60, at: 90, df: 60, sa: 53, sd: 50, sp: 72 },
        weightkg: 12,
        nfe: true,
        abilities: { 0: 'Inner Focus' },
    },
    'Linoone-Galar': {
        types: ['Dark', 'Normal'],
        bs: { hp: 78, at: 70, df: 61, sa: 50, sd: 61, sp: 100 },
        weightkg: 32.5,
        nfe: true,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Linoone',
    },
    'Magearna-Original': {
        types: ['Steel', 'Fairy'],
        bs: { hp: 80, at: 95, df: 115, sa: 130, sd: 115, sp: 65 },
        weightkg: 80.5,
        gender: 'N',
        abilities: { 0: 'Soul-Heart' },
        baseSpecies: 'Magearna',
    },
    'Meowth-Galar': {
        types: ['Steel'],
        bs: { hp: 50, at: 65, df: 55, sa: 40, sd: 40, sp: 40 },
        weightkg: 7.5,
        nfe: true,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Meowth',
    },
    Miasmaw: {
        types: ['Bug', 'Dragon'],
        bs: { hp: 85, at: 135, df: 60, sa: 88, sd: 105, sp: 99 },
        weightkg: 57,
        abilities: { 0: 'Neutralizing Gas' },
    },
    Miasmite: {
        types: ['Bug', 'Dragon'],
        bs: { hp: 40, at: 85, df: 60, sa: 52, sd: 52, sp: 44 },
        weightkg: 10.1,
        nfe: true,
        abilities: { 0: 'Neutralizing Gas' },
    },
    Milcery: {
        types: ['Fairy'],
        bs: { hp: 45, at: 40, df: 40, sa: 50, sd: 61, sp: 34 },
        weightkg: 0.3,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Sweet Veil' },
    },
    'Moltres-Galar': {
        types: ['Dark', 'Flying'],
        bs: { hp: 90, at: 85, df: 90, sa: 100, sd: 125, sp: 90 },
        weightkg: 66,
        gender: 'N',
        abilities: { 0: 'Berserk' },
        baseSpecies: 'Moltres',
    },
    Morgrem: {
        types: ['Dark', 'Fairy'],
        bs: { hp: 65, at: 60, df: 45, sa: 75, sd: 55, sp: 70 },
        weightkg: 12.5,
        gender: 'M',
        nfe: true,
        abilities: { 0: 'Prankster' },
    },
    Morpeko: {
        types: ['Electric', 'Dark'],
        bs: { hp: 58, at: 95, df: 58, sa: 70, sd: 58, sp: 97 },
        weightkg: 3,
        abilities: { 0: 'Hunger Switch' },
        otherFormes: ['Morpeko-Hangry'],
    },
    'Morpeko-Hangry': {
        types: ['Electric', 'Dark'],
        bs: { hp: 58, at: 95, df: 58, sa: 70, sd: 58, sp: 97 },
        weightkg: 3,
        abilities: { 0: 'Hunger Switch' },
        baseSpecies: 'Morpeko',
    },
    'Mr. Mime-Galar': {
        types: ['Ice', 'Psychic'],
        bs: { hp: 50, at: 65, df: 65, sa: 90, sd: 90, sp: 100 },
        weightkg: 56.8,
        nfe: true,
        abilities: { 0: 'Vital Spirit' },
        baseSpecies: 'Mr. Mime',
    },
    'Mr. Rime': {
        types: ['Ice', 'Psychic'],
        bs: { hp: 80, at: 85, df: 75, sa: 110, sd: 100, sp: 70 },
        weightkg: 58.2,
        abilities: { 0: 'Tangled Feet' },
    },
    Nickit: {
        types: ['Dark'],
        bs: { hp: 40, at: 28, df: 28, sa: 47, sd: 52, sp: 50 },
        weightkg: 8.9,
        nfe: true,
        abilities: { 0: 'Run Away' },
    },
    Obstagoon: {
        types: ['Dark', 'Normal'],
        bs: { hp: 93, at: 90, df: 101, sa: 60, sd: 81, sp: 95 },
        weightkg: 46,
        abilities: { 0: 'Reckless' },
    },
    Orbeetle: {
        types: ['Bug', 'Psychic'],
        bs: { hp: 60, at: 45, df: 110, sa: 80, sd: 120, sp: 90 },
        weightkg: 40.8,
        abilities: { 0: 'Swarm' },
        canGigantamax: 'G-Max Gravitas',
    },
    Perrserker: {
        types: ['Steel'],
        bs: { hp: 70, at: 110, df: 100, sa: 50, sd: 60, sp: 50 },
        weightkg: 28,
        abilities: { 0: 'Battle Armor' },
    },
    'Pikachu-World': {
        types: ['Electric'],
        bs: { hp: 35, at: 55, df: 40, sa: 50, sd: 50, sp: 90 },
        weightkg: 6,
        gender: 'M',
        abilities: { 0: 'Static' },
        baseSpecies: 'Pikachu',
    },
    Pincurchin: {
        types: ['Electric'],
        bs: { hp: 48, at: 101, df: 95, sa: 91, sd: 85, sp: 15 },
        weightkg: 1,
        abilities: { 0: 'Lightning Rod' },
    },
    Polteageist: {
        types: ['Ghost'],
        bs: { hp: 60, at: 65, df: 65, sa: 134, sd: 114, sp: 70 },
        weightkg: 0.4,
        gender: 'N',
        abilities: { 0: 'Weak Armor' },
        otherFormes: ['Polteageist-Antique'],
    },
    'Polteageist-Antique': {
        types: ['Ghost'],
        bs: { hp: 60, at: 65, df: 65, sa: 134, sd: 114, sp: 70 },
        weightkg: 0.4,
        gender: 'N',
        abilities: { 0: 'Weak Armor' },
        baseSpecies: 'Polteageist',
    },
    'Ponyta-Galar': {
        types: ['Psychic'],
        bs: { hp: 50, at: 85, df: 55, sa: 65, sd: 65, sp: 90 },
        weightkg: 24,
        nfe: true,
        abilities: { 0: 'Run Away' },
        baseSpecies: 'Ponyta',
    },
    Raboot: {
        types: ['Fire'],
        bs: { hp: 65, at: 86, df: 60, sa: 55, sd: 60, sp: 94 },
        weightkg: 9,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    'Rapidash-Galar': {
        types: ['Psychic', 'Fairy'],
        bs: { hp: 65, at: 100, df: 70, sa: 80, sd: 80, sp: 105 },
        weightkg: 80,
        abilities: { 0: 'Run Away' },
        baseSpecies: 'Rapidash',
    },
    Regidrago: {
        types: ['Dragon'],
        bs: { hp: 200, at: 100, df: 50, sa: 100, sd: 50, sp: 80 },
        weightkg: 200,
        gender: 'N',
        abilities: { 0: 'Dragon\'s Maw' },
    },
    Regieleki: {
        types: ['Electric'],
        bs: { hp: 80, at: 100, df: 50, sa: 100, sd: 50, sp: 200 },
        weightkg: 145,
        gender: 'N',
        abilities: { 0: 'Transistor' },
    },
    Rillaboom: {
        types: ['Grass'],
        bs: { hp: 100, at: 125, df: 90, sa: 60, sd: 70, sp: 85 },
        weightkg: 90,
        abilities: { 0: 'Overgrow' },
        canGigantamax: 'G-Max Drum Solo',
    },
    Rolycoly: {
        types: ['Rock'],
        bs: { hp: 30, at: 40, df: 50, sa: 40, sd: 50, sp: 30 },
        weightkg: 12,
        nfe: true,
        abilities: { 0: 'Steam Engine' },
    },
    Rookidee: {
        types: ['Flying'],
        bs: { hp: 38, at: 47, df: 35, sa: 33, sd: 35, sp: 57 },
        weightkg: 1.8,
        nfe: true,
        abilities: { 0: 'Keen Eye' },
    },
    Runerigus: {
        types: ['Ground', 'Ghost'],
        bs: { hp: 58, at: 95, df: 145, sa: 50, sd: 105, sp: 30 },
        weightkg: 66.6,
        abilities: { 0: 'Wandering Spirit' },
    },
    Saharaja: {
        types: ['Ground'],
        bs: { hp: 70, at: 112, df: 105, sa: 65, sd: 123, sp: 78 },
        weightkg: 303.9,
        abilities: { 0: 'Water Absorb' },
    },
    Saharascal: {
        types: ['Ground'],
        bs: { hp: 50, at: 80, df: 65, sa: 45, sd: 90, sp: 70 },
        weightkg: 48,
        nfe: true,
        abilities: { 0: 'Water Absorb' },
    },
    Sandaconda: {
        types: ['Ground'],
        bs: { hp: 72, at: 107, df: 125, sa: 65, sd: 70, sp: 71 },
        weightkg: 65.5,
        abilities: { 0: 'Sand Spit' },
        canGigantamax: 'G-Max Sandblast',
    },
    Scorbunny: {
        types: ['Fire'],
        bs: { hp: 50, at: 71, df: 40, sa: 40, sd: 40, sp: 69 },
        weightkg: 4.5,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Silicobra: {
        types: ['Ground'],
        bs: { hp: 52, at: 57, df: 75, sa: 35, sd: 50, sp: 46 },
        weightkg: 7.6,
        nfe: true,
        abilities: { 0: 'Sand Spit' },
    },
    Sinistea: {
        types: ['Ghost'],
        bs: { hp: 40, at: 45, df: 45, sa: 74, sd: 54, sp: 50 },
        weightkg: 0.2,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Weak Armor' },
        otherFormes: ['Sinistea-Antique'],
    },
    'Sinistea-Antique': {
        types: ['Ghost'],
        bs: { hp: 40, at: 45, df: 45, sa: 74, sd: 54, sp: 50 },
        weightkg: 0.2,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Weak Armor' },
        baseSpecies: 'Sinistea',
    },
    'Sirfetch\u2019d': {
        types: ['Fighting'],
        bs: { hp: 62, at: 135, df: 95, sa: 68, sd: 82, sp: 65 },
        weightkg: 117,
        abilities: { 0: 'Steadfast' },
    },
    Sizzlipede: {
        types: ['Fire', 'Bug'],
        bs: { hp: 50, at: 65, df: 45, sa: 50, sd: 50, sp: 45 },
        weightkg: 1,
        nfe: true,
        abilities: { 0: 'Flash Fire' },
    },
    Skwovet: {
        types: ['Normal'],
        bs: { hp: 70, at: 55, df: 55, sa: 35, sd: 35, sp: 25 },
        weightkg: 2.5,
        nfe: true,
        abilities: { 0: 'Cheek Pouch' },
    },
    'Slowbro-Galar': {
        types: ['Poison', 'Psychic'],
        bs: { hp: 95, at: 100, df: 95, sa: 100, sd: 70, sp: 30 },
        weightkg: 70.5,
        abilities: { 0: 'Quick Draw' },
        baseSpecies: 'Slowbro',
    },
    'Slowking-Galar': {
        types: ['Poison', 'Psychic'],
        bs: { hp: 95, at: 65, df: 80, sa: 110, sd: 110, sp: 30 },
        weightkg: 79.5,
        abilities: { 0: 'Curious Medicine' },
        baseSpecies: 'Slowking',
    },
    'Slowpoke-Galar': {
        types: ['Psychic'],
        bs: { hp: 90, at: 65, df: 65, sa: 40, sd: 40, sp: 15 },
        weightkg: 36,
        nfe: true,
        abilities: { 0: 'Gluttony' },
        baseSpecies: 'Slowpoke',
    },
    Solotl: {
        types: ['Fire', 'Dragon'],
        bs: { hp: 68, at: 48, df: 34, sa: 72, sd: 24, sp: 84 },
        weightkg: 11.8,
        nfe: true,
        abilities: { 0: 'Regenerator' },
    },
    Snom: {
        types: ['Ice', 'Bug'],
        bs: { hp: 30, at: 25, df: 35, sa: 45, sd: 30, sp: 20 },
        weightkg: 3.8,
        nfe: true,
        abilities: { 0: 'Shield Dust' },
    },
    Sobble: {
        types: ['Water'],
        bs: { hp: 50, at: 40, df: 40, sa: 70, sd: 40, sp: 70 },
        weightkg: 4,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Spectrier: {
        types: ['Ghost'],
        bs: { hp: 100, at: 65, df: 60, sa: 145, sd: 80, sp: 130 },
        weightkg: 44.5,
        gender: 'N',
        abilities: { 0: 'Grim Neigh' },
    },
    Stonjourner: {
        types: ['Rock'],
        bs: { hp: 100, at: 125, df: 135, sa: 20, sd: 20, sp: 70 },
        weightkg: 520,
        abilities: { 0: 'Power Spot' },
    },
    'Stunfisk-Galar': {
        types: ['Ground', 'Steel'],
        bs: { hp: 109, at: 81, df: 99, sa: 66, sd: 84, sp: 32 },
        weightkg: 20.5,
        abilities: { 0: 'Mimicry' },
        baseSpecies: 'Stunfisk',
    },
    Thievul: {
        types: ['Dark'],
        bs: { hp: 70, at: 58, df: 58, sa: 87, sd: 92, sp: 90 },
        weightkg: 19.9,
        abilities: { 0: 'Run Away' },
    },
    Thwackey: {
        types: ['Grass'],
        bs: { hp: 70, at: 85, df: 70, sa: 55, sd: 60, sp: 80 },
        weightkg: 14,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Toxel: {
        types: ['Electric', 'Poison'],
        bs: { hp: 40, at: 38, df: 35, sa: 54, sd: 35, sp: 40 },
        weightkg: 11,
        nfe: true,
        abilities: { 0: 'Rattled' },
    },
    Toxtricity: {
        types: ['Electric', 'Poison'],
        bs: { hp: 75, at: 98, df: 70, sa: 114, sd: 70, sp: 75 },
        weightkg: 40,
        abilities: { 0: 'Punk Rock' },
        canGigantamax: 'G-Max Stun Shock',
        otherFormes: ['Toxtricity-Low-Key'],
    },
    'Toxtricity-Low-Key': {
        types: ['Electric', 'Poison'],
        bs: { hp: 75, at: 98, df: 70, sa: 114, sd: 70, sp: 75 },
        weightkg: 40,
        abilities: { 0: 'Punk Rock' },
        canGigantamax: 'G-Max Stun Shock',
        baseSpecies: 'Toxtricity',
    },
    Urshifu: {
        types: ['Fighting', 'Dark'],
        bs: { hp: 100, at: 130, df: 100, sa: 63, sd: 60, sp: 97 },
        weightkg: 105,
        abilities: { 0: 'Unseen Fist' },
        canGigantamax: 'G-Max One Blow',
        otherFormes: ['Urshifu-Rapid-Strike'],
    },
    'Urshifu-Rapid-Strike': {
        types: ['Fighting', 'Water'],
        bs: { hp: 100, at: 130, df: 100, sa: 63, sd: 60, sp: 97 },
        weightkg: 105,
        abilities: { 0: 'Unseen Fist' },
        canGigantamax: 'G-Max Rapid Flow',
        baseSpecies: 'Urshifu',
    },
    Venomicon: {
        types: ['Poison', 'Flying'],
        bs: { hp: 85, at: 50, df: 113, sa: 118, sd: 90, sp: 64 },
        weightkg: 11.5,
        gender: 'N',
        abilities: { 0: 'Stamina' },
        otherFormes: ['Venomicon-Epilogue'],
    },
    'Venomicon-Epilogue': {
        types: ['Poison', 'Flying'],
        bs: { hp: 85, at: 102, df: 85, sa: 62, sd: 85, sp: 101 },
        weightkg: 12.4,
        gender: 'N',
        abilities: { 0: 'Tinted Lens' },
        baseSpecies: 'Venomicon',
    },
    'Weezing-Galar': {
        types: ['Poison', 'Fairy'],
        bs: { hp: 65, at: 90, df: 120, sa: 85, sd: 70, sp: 60 },
        weightkg: 16,
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Weezing',
    },
    Wooloo: {
        types: ['Normal'],
        bs: { hp: 42, at: 40, df: 55, sa: 40, sd: 45, sp: 48 },
        weightkg: 6,
        nfe: true,
        abilities: { 0: 'Fluffy' },
    },
    'Yamask-Galar': {
        types: ['Ground', 'Ghost'],
        bs: { hp: 38, at: 55, df: 85, sa: 30, sd: 65, sp: 30 },
        weightkg: 1.5,
        nfe: true,
        abilities: { 0: 'Wandering Spirit' },
        baseSpecies: 'Yamask',
    },
    Yamper: {
        types: ['Electric'],
        bs: { hp: 59, at: 45, df: 50, sa: 40, sd: 50, sp: 26 },
        weightkg: 13.5,
        nfe: true,
        abilities: { 0: 'Ball Fetch' },
    },
    Zacian: {
        types: ['Fairy'],
        bs: { hp: 92, at: 130, df: 115, sa: 80, sd: 115, sp: 138 },
        weightkg: 110,
        gender: 'N',
        abilities: { 0: 'Intrepid Sword' },
        otherFormes: ['Zacian-Crowned'],
    },
    'Zacian-Crowned': {
        types: ['Fairy', 'Steel'],
        bs: { hp: 92, at: 170, df: 115, sa: 80, sd: 115, sp: 148 },
        weightkg: 355,
        gender: 'N',
        abilities: { 0: 'Intrepid Sword' },
        baseSpecies: 'Zacian',
    },
    Zamazenta: {
        types: ['Fighting'],
        bs: { hp: 92, at: 130, df: 115, sa: 80, sd: 115, sp: 138 },
        weightkg: 210,
        gender: 'N',
        abilities: { 0: 'Dauntless Shield' },
        otherFormes: ['Zamazenta-Crowned'],
    },
    'Zamazenta-Crowned': {
        types: ['Fighting', 'Steel'],
        bs: { hp: 92, at: 130, df: 145, sa: 80, sd: 145, sp: 128 },
        weightkg: 785,
        gender: 'N',
        abilities: { 0: 'Dauntless Shield' },
        baseSpecies: 'Zamazenta',
    },
    'Zapdos-Galar': {
        types: ['Fighting', 'Flying'],
        bs: { hp: 90, at: 125, df: 90, sa: 85, sd: 90, sp: 100 },
        weightkg: 58.2,
        gender: 'N',
        abilities: { 0: 'Defiant' },
        baseSpecies: 'Zapdos',
    },
    Zarude: {
        types: ['Dark', 'Grass'],
        bs: { hp: 105, at: 120, df: 105, sa: 70, sd: 95, sp: 105 },
        weightkg: 70,
        gender: 'N',
        abilities: { 0: 'Leaf Guard' },
        otherFormes: ['Zarude-Dada'],
    },
    'Zarude-Dada': {
        types: ['Dark', 'Grass'],
        bs: { hp: 105, at: 120, df: 105, sa: 70, sd: 95, sp: 105 },
        weightkg: 70,
        gender: 'N',
        abilities: { 0: 'Leaf Guard' },
        baseSpecies: 'Zarude',
    },
    'Zigzagoon-Galar': {
        types: ['Dark', 'Normal'],
        bs: { hp: 38, at: 30, df: 41, sa: 30, sd: 41, sp: 60 },
        weightkg: 17.5,
        nfe: true,
        abilities: { 0: 'Pickup' },
        baseSpecies: 'Zigzagoon',
    },
};
const SS = (0, util_1.extend)(true, {}, SM, SS_PATCH);
delete SS['Eevee-Starter'];
removeAttr(SS, 'Eevee', 'otherFormes');
delete SS['Pikachu-Starter'];
const TOTEM_SIZED = [
    'Araquanid-Totem',
    'Gumshoos-Totem',
    'Kommo-o-Totem',
    'Lurantis-Totem',
    'Marowak-Alola-Totem',
    'Mimikyu-Busted-Totem',
    'Mimikyu-Totem',
    'Raticate-Alola-Totem',
    'Ribombee-Totem',
    'Salazzle-Totem',
    'Togedemaru-Totem',
    'Vikavolt-Totem',
];
for (const species of TOTEM_SIZED) {
    const base = SS[SS[species].baseSpecies];
    base.otherFormes = [...new Set(base.otherFormes)].filter(f => !f.endsWith('-Totem'));
    if (!base.otherFormes.length)
        delete base.otherFormes;
    delete SS[species];
}
const PLA_PATCH = {
    Arcanine: { otherFormes: ['Arcanine-Hisui'] },
    Avalugg: { otherFormes: ['Avalugg-Hisui'] },
    Basculin: { otherFormes: ['Basculin-Blue-Striped', 'Basculin-White-Striped'] },
    Braviary: { otherFormes: ['Braviary-Hisui'] },
    Decidueye: { otherFormes: ['Decidueye-Hisui'] },
    Dialga: { otherFormes: ['Dialga-Origin'] },
    Electrode: { otherFormes: ['Electrode-Hisui'] },
    Goodra: { otherFormes: ['Goodra-Hisui'] },
    Growlithe: { otherFormes: ['Growlithe-Hisui'] },
    Lilligant: { otherFormes: ['Lilligant-Hisui'] },
    Palkia: { otherFormes: ['Palkia-Origin'] },
    Qwilfish: { otherFormes: ['Qwilfish-Hisui'] },
    Samurott: { otherFormes: ['Samurott-Hisui'] },
    Sliggoo: { otherFormes: ['Sliggoo-Hisui'] },
    Sneasel: { otherFormes: ['Sneasel-Hisui'] },
    Stantler: { nfe: true },
    Typhlosion: { otherFormes: ['Typhlosion-Hisui'] },
    Ursaring: { nfe: true },
    Voltorb: { otherFormes: ['Voltorb-Hisui'] },
    Zoroark: { otherFormes: ['Zoroark-Hisui'] },
    Zorua: { otherFormes: ['Zorua-Hisui'] },
    'Arcanine-Hisui': {
        types: ['Fire', 'Rock'],
        bs: { hp: 95, at: 115, df: 80, sa: 95, sd: 80, sp: 90 },
        weightkg: 168,
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Arcanine',
    },
    'Avalugg-Hisui': {
        types: ['Ice', 'Rock'],
        bs: { hp: 95, at: 127, df: 184, sa: 34, sd: 36, sp: 38 },
        weightkg: 262.4,
        abilities: { 0: 'Strong Jaw' },
        baseSpecies: 'Avalugg',
    },
    Basculegion: {
        types: ['Water', 'Ghost'],
        bs: { hp: 120, at: 112, df: 65, sa: 80, sd: 75, sp: 78 },
        weightkg: 110,
        gender: 'M',
        abilities: { 0: 'Swift Swim' },
        otherFormes: ['Basculegion-F'],
    },
    'Basculegion-F': {
        types: ['Water', 'Ghost'],
        bs: { hp: 120, at: 92, df: 65, sa: 100, sd: 75, sp: 78 },
        weightkg: 110,
        gender: 'F',
        abilities: { 0: 'Swift Swim' },
        baseSpecies: 'Basculegion',
    },
    'Basculin-White-Striped': {
        types: ['Water'],
        bs: { hp: 70, at: 92, df: 65, sa: 80, sd: 55, sp: 98 },
        weightkg: 18,
        nfe: true,
        abilities: { 0: 'Rattled' },
        baseSpecies: 'Basculin',
    },
    'Braviary-Hisui': {
        types: ['Psychic', 'Flying'],
        bs: { hp: 110, at: 83, df: 70, sa: 112, sd: 70, sp: 65 },
        weightkg: 43.4,
        gender: 'M',
        abilities: { 0: 'Keen Eye' },
        baseSpecies: 'Braviary',
    },
    'Decidueye-Hisui': {
        types: ['Grass', 'Fighting'],
        bs: { hp: 88, at: 112, df: 80, sa: 95, sd: 95, sp: 60 },
        weightkg: 37,
        abilities: { 0: 'Overgrow' },
        baseSpecies: 'Decidueye',
    },
    'Dialga-Origin': {
        types: ['Steel', 'Dragon'],
        bs: { hp: 100, at: 100, df: 120, sa: 150, sd: 120, sp: 90 },
        weightkg: 850,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        baseSpecies: 'Dialga',
    },
    'Electrode-Hisui': {
        types: ['Electric', 'Grass'],
        bs: { hp: 60, at: 50, df: 70, sa: 80, sd: 80, sp: 150 },
        weightkg: 71,
        gender: 'N',
        abilities: { 0: 'Soundproof' },
        baseSpecies: 'Electrode',
    },
    Enamorus: {
        types: ['Fairy', 'Flying'],
        bs: { hp: 74, at: 115, df: 70, sa: 135, sd: 80, sp: 106 },
        weightkg: 48,
        gender: 'F',
        abilities: { 0: 'Cute Charm' },
        otherFormes: ['Enamorus-Therian'],
    },
    'Enamorus-Therian': {
        types: ['Fairy', 'Flying'],
        bs: { hp: 74, at: 115, df: 110, sa: 135, sd: 100, sp: 46 },
        weightkg: 48,
        gender: 'F',
        abilities: { 0: 'Overcoat' },
        baseSpecies: 'Enamorus',
    },
    'Goodra-Hisui': {
        types: ['Steel', 'Dragon'],
        bs: { hp: 80, at: 100, df: 100, sa: 110, sd: 150, sp: 60 },
        weightkg: 334.1,
        abilities: { 0: 'Sap Sipper' },
        baseSpecies: 'Goodra',
    },
    'Growlithe-Hisui': {
        types: ['Fire', 'Rock'],
        bs: { hp: 60, at: 75, df: 45, sa: 65, sd: 50, sp: 55 },
        weightkg: 22.7,
        nfe: true,
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Growlithe',
    },
    Kleavor: {
        types: ['Bug', 'Rock'],
        bs: { hp: 70, at: 135, df: 95, sa: 45, sd: 70, sp: 85 },
        weightkg: 89,
        abilities: { 0: 'Swarm' },
    },
    'Lilligant-Hisui': {
        types: ['Grass', 'Fighting'],
        bs: { hp: 70, at: 105, df: 75, sa: 50, sd: 75, sp: 105 },
        weightkg: 19.2,
        gender: 'F',
        abilities: { 0: 'Chlorophyll' },
        baseSpecies: 'Lilligant',
    },
    Overqwil: {
        types: ['Dark', 'Poison'],
        bs: { hp: 85, at: 115, df: 95, sa: 65, sd: 65, sp: 85 },
        weightkg: 60.5,
        abilities: { 0: 'Poison Point' },
    },
    'Palkia-Origin': {
        types: ['Water', 'Dragon'],
        bs: { hp: 90, at: 100, df: 100, sa: 150, sd: 120, sp: 120 },
        weightkg: 660,
        gender: 'N',
        abilities: { 0: 'Pressure' },
        baseSpecies: 'Palkia',
    },
    'Qwilfish-Hisui': {
        types: ['Dark', 'Poison'],
        bs: { hp: 65, at: 95, df: 85, sa: 55, sd: 55, sp: 85 },
        weightkg: 3.9,
        nfe: true,
        abilities: { 0: 'Poison Point' },
        baseSpecies: 'Qwilfish',
    },
    'Samurott-Hisui': {
        types: ['Water', 'Dark'],
        bs: { hp: 90, at: 108, df: 80, sa: 100, sd: 65, sp: 85 },
        weightkg: 58.2,
        abilities: { 0: 'Torrent' },
        baseSpecies: 'Samurott',
    },
    'Sliggoo-Hisui': {
        types: ['Steel', 'Dragon'],
        bs: { hp: 58, at: 75, df: 83, sa: 83, sd: 113, sp: 40 },
        weightkg: 68.5,
        nfe: true,
        abilities: { 0: 'Sap Sipper' },
        baseSpecies: 'Sliggoo',
    },
    'Sneasel-Hisui': {
        types: ['Fighting', 'Poison'],
        bs: { hp: 55, at: 95, df: 55, sa: 35, sd: 75, sp: 115 },
        weightkg: 27,
        nfe: true,
        abilities: { 0: 'Inner Focus' },
        baseSpecies: 'Sneasel',
    },
    Sneasler: {
        types: ['Fighting', 'Poison'],
        bs: { hp: 80, at: 130, df: 60, sa: 40, sd: 80, sp: 120 },
        weightkg: 43,
        abilities: { 0: 'Pressure' },
    },
    'Typhlosion-Hisui': {
        types: ['Fire', 'Ghost'],
        bs: { hp: 73, at: 84, df: 78, sa: 119, sd: 85, sp: 95 },
        weightkg: 69.8,
        abilities: { 0: 'Blaze' },
        baseSpecies: 'Typhlosion',
    },
    Ursaluna: {
        types: ['Ground', 'Normal'],
        bs: { hp: 130, at: 140, df: 105, sa: 45, sd: 80, sp: 50 },
        weightkg: 290,
        abilities: { 0: 'Guts' },
    },
    'Voltorb-Hisui': {
        types: ['Electric', 'Grass'],
        bs: { hp: 40, at: 30, df: 50, sa: 55, sd: 55, sp: 100 },
        weightkg: 13,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Soundproof' },
        baseSpecies: 'Voltorb',
    },
    Wyrdeer: {
        types: ['Normal', 'Psychic'],
        bs: { hp: 103, at: 105, df: 72, sa: 105, sd: 75, sp: 65 },
        weightkg: 95.1,
        abilities: { 0: 'Intimidate' },
    },
    'Zoroark-Hisui': {
        types: ['Normal', 'Ghost'],
        bs: { hp: 55, at: 100, df: 60, sa: 125, sd: 60, sp: 110 },
        weightkg: 73,
        abilities: { 0: 'Illusion' },
        baseSpecies: 'Zoroark',
    },
    'Zorua-Hisui': {
        types: ['Normal', 'Ghost'],
        bs: { hp: 35, at: 60, df: 40, sa: 85, sd: 40, sp: 70 },
        weightkg: 12.5,
        nfe: true,
        abilities: { 0: 'Illusion' },
        baseSpecies: 'Zorua',
    },
};
const SV_PATCH = {
    Bisharp: { nfe: true },
    Cresselia: { bs: { df: 110, sd: 120 } },
    Dunsparce: { nfe: true },
    Duraludon: { nfe: true },
    Girafarig: { nfe: true },
    Kitsunoh: { bs: { at: 103, sp: 120 } },
    Primeape: { nfe: true },
    Tauros: { otherFormes: ['Tauros-Paldea-Aqua', 'Tauros-Paldea-Blaze', 'Tauros-Paldea-Combat'] },
    Ursaluna: { otherFormes: ['Ursaluna-Bloodmoon'] },
    Wooper: { otherFormes: ['Wooper-Paldea'] },
    Zacian: { bs: { at: 120 } },
    'Zacian-Crowned': { bs: { at: 150 } },
    Zamazenta: { bs: { at: 120 } },
    'Zamazenta-Crowned': { bs: { at: 120, df: 140, sd: 140 } },
    Ababo: {
        types: ['Fairy'],
        bs: { hp: 42, at: 35, df: 27, sa: 35, sd: 35, sp: 38 },
        weightkg: 3.5,
        nfe: true,
        abilities: { 0: 'Pixilate' },
    },
    Annihilape: {
        types: ['Fighting', 'Ghost'],
        bs: { hp: 110, at: 115, df: 80, sa: 50, sd: 90, sp: 90 },
        weightkg: 56,
        abilities: { 0: 'Vital Spirit' },
    },
    Arboliva: {
        types: ['Grass', 'Normal'],
        bs: { hp: 78, at: 69, df: 90, sa: 125, sd: 109, sp: 39 },
        weightkg: 48.2,
        abilities: { 0: 'Seed Sower' },
    },
    Archaludon: {
        types: ['Steel', 'Dragon'],
        bs: { hp: 90, at: 105, df: 130, sa: 125, sd: 65, sp: 85 },
        weightkg: 60,
        abilities: { 0: 'Stamina' },
    },
    Arctibax: {
        types: ['Dragon', 'Ice'],
        bs: { hp: 90, at: 95, df: 66, sa: 45, sd: 65, sp: 62 },
        weightkg: 30,
        nfe: true,
        abilities: { 0: 'Thermal Exchange' },
    },
    Armarouge: {
        types: ['Fire', 'Psychic'],
        bs: { hp: 85, at: 60, df: 100, sa: 125, sd: 80, sp: 75 },
        weightkg: 85,
        abilities: { 0: 'Flash Fire' },
    },
    Baxcalibur: {
        types: ['Dragon', 'Ice'],
        bs: { hp: 115, at: 145, df: 92, sa: 75, sd: 86, sp: 87 },
        weightkg: 210,
        abilities: { 0: 'Thermal Exchange' },
    },
    Bellibolt: {
        types: ['Electric'],
        bs: { hp: 109, at: 64, df: 91, sa: 103, sd: 83, sp: 45 },
        weightkg: 113,
        abilities: { 0: 'Electromorphosis' },
    },
    Bombirdier: {
        types: ['Flying', 'Dark'],
        bs: { hp: 70, at: 103, df: 85, sa: 60, sd: 85, sp: 82 },
        weightkg: 42.9,
        abilities: { 0: 'Big Pecks' },
    },
    Brambleghast: {
        types: ['Grass', 'Ghost'],
        bs: { hp: 55, at: 115, df: 70, sa: 80, sd: 70, sp: 90 },
        weightkg: 6,
        abilities: { 0: 'Wind Rider' },
    },
    Bramblin: {
        types: ['Grass', 'Ghost'],
        bs: { hp: 40, at: 65, df: 30, sa: 45, sd: 35, sp: 60 },
        weightkg: 0.6,
        nfe: true,
        abilities: { 0: 'Wind Rider' },
    },
    'Brute Bonnet': {
        types: ['Grass', 'Dark'],
        bs: { hp: 111, at: 127, df: 99, sa: 79, sd: 99, sp: 55 },
        weightkg: 21,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Capsakid: {
        types: ['Grass'],
        bs: { hp: 50, at: 62, df: 40, sa: 62, sd: 40, sp: 50 },
        weightkg: 3,
        nfe: true,
        abilities: { 0: 'Chlorophyll' },
    },
    Ceruledge: {
        types: ['Fire', 'Ghost'],
        bs: { hp: 75, at: 125, df: 80, sa: 60, sd: 100, sp: 85 },
        weightkg: 62,
        abilities: { 0: 'Flash Fire' },
    },
    Cetitan: {
        types: ['Ice'],
        bs: { hp: 170, at: 113, df: 65, sa: 45, sd: 55, sp: 73 },
        weightkg: 700,
        abilities: { 0: 'Thick Fat' },
    },
    Cetoddle: {
        types: ['Ice'],
        bs: { hp: 108, at: 68, df: 45, sa: 30, sd: 40, sp: 43 },
        weightkg: 45,
        nfe: true,
        abilities: { 0: 'Thick Fat' },
    },
    Charcadet: {
        types: ['Fire'],
        bs: { hp: 40, at: 50, df: 40, sa: 50, sd: 40, sp: 35 },
        weightkg: 10.5,
        nfe: true,
        abilities: { 0: 'Flash Fire' },
    },
    'Chi-Yu': {
        types: ['Dark', 'Fire'],
        bs: { hp: 55, at: 80, df: 80, sa: 135, sd: 120, sp: 100 },
        weightkg: 4.9,
        gender: 'N',
        abilities: { 0: 'Beads of Ruin' },
    },
    'Chien-Pao': {
        types: ['Dark', 'Ice'],
        bs: { hp: 80, at: 120, df: 80, sa: 90, sd: 65, sp: 135 },
        weightkg: 152.2,
        gender: 'N',
        abilities: { 0: 'Sword of Ruin' },
    },
    Chuggon: {
        types: ['Dragon', 'Poison'],
        bs: { hp: 30, at: 23, df: 77, sa: 55, sd: 65, sp: 30 },
        weightkg: 50,
        nfe: true,
        abilities: { 0: 'Shell Armor' },
    },
    Chuggalong: {
        types: ['Dragon', 'Poison'],
        bs: { hp: 45, at: 43, df: 117, sa: 120, sd: 110, sp: 108 },
        weightkg: 201.6,
        abilities: { 0: 'Armor Tail' },
    },
    Clodsire: {
        types: ['Poison', 'Ground'],
        bs: { hp: 130, at: 75, df: 60, sa: 45, sd: 100, sp: 20 },
        weightkg: 223,
        abilities: { 0: 'Poison Point' },
    },
    Cresceidon: {
        types: ['Water', 'Fairy'],
        bs: { hp: 80, at: 32, df: 111, sa: 88, sd: 99, sp: 124 },
        weightkg: 999.9,
        abilities: { 0: 'Multiscale' },
    },
    Crocalor: {
        types: ['Fire'],
        bs: { hp: 81, at: 55, df: 78, sa: 90, sd: 58, sp: 49 },
        weightkg: 30.7,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Cyclizar: {
        types: ['Dragon', 'Normal'],
        bs: { hp: 70, at: 95, df: 65, sa: 85, sd: 65, sp: 121 },
        weightkg: 63,
        abilities: { 0: 'Shed Skin' },
    },
    Dachsbun: {
        types: ['Fairy'],
        bs: { hp: 57, at: 80, df: 115, sa: 50, sd: 80, sp: 95 },
        weightkg: 14.9,
        abilities: { 0: 'Well-Baked Body' },
    },
    Dipplin: {
        types: ['Grass', 'Dragon'],
        bs: { hp: 80, at: 80, df: 110, sa: 95, sd: 80, sp: 40 },
        weightkg: 4.4,
        nfe: true,
        abilities: { 0: 'Supersweet Syrup' },
    },
    Dolliv: {
        types: ['Grass', 'Normal'],
        bs: { hp: 52, at: 53, df: 60, sa: 78, sd: 78, sp: 33 },
        weightkg: 11.9,
        nfe: true,
        abilities: { 0: 'Early Bird' },
    },
    Dondozo: {
        types: ['Water'],
        bs: { hp: 150, at: 100, df: 115, sa: 65, sd: 65, sp: 35 },
        weightkg: 220,
        abilities: { 0: 'Unaware' },
    },
    Draggalong: {
        types: ['Dragon', 'Poison'],
        bs: { hp: 40, at: 33, df: 92, sa: 95, sd: 80, sp: 85 },
        weightkg: 110,
        nfe: true,
        abilities: { 0: 'Armor Tail' },
    },
    Dudunsparce: {
        types: ['Normal'],
        bs: { hp: 125, at: 100, df: 80, sa: 85, sd: 75, sp: 55 },
        weightkg: 39.2,
        abilities: { 0: 'Serene Grace' },
        otherFormes: ['Dudunsparce-Three-Segment'],
    },
    'Dudunsparce-Three-Segment': {
        types: ['Normal'],
        bs: { hp: 125, at: 100, df: 80, sa: 85, sd: 75, sp: 55 },
        weightkg: 47.4,
        abilities: { 0: 'Serene Grace' },
        baseSpecies: 'Dudunsparce',
    },
    Espathra: {
        types: ['Psychic'],
        bs: { hp: 95, at: 60, df: 60, sa: 101, sd: 60, sp: 105 },
        weightkg: 90,
        abilities: { 0: 'Opportunist' },
    },
    Farigiraf: {
        types: ['Normal', 'Psychic'],
        bs: { hp: 120, at: 90, df: 70, sa: 110, sd: 70, sp: 60 },
        weightkg: 160,
        abilities: { 0: 'Cud Chew' },
    },
    Fezandipiti: {
        types: ['Poison', 'Fairy'],
        bs: { hp: 88, at: 91, df: 82, sa: 70, sd: 125, sp: 99 },
        weightkg: 30.1,
        gender: 'M',
        abilities: { 0: 'Toxic Chain' },
    },
    Fidough: {
        types: ['Fairy'],
        bs: { hp: 37, at: 55, df: 70, sa: 30, sd: 55, sp: 65 },
        weightkg: 10.9,
        nfe: true,
        abilities: { 0: 'Own Tempo' },
    },
    Finizen: {
        types: ['Water'],
        bs: { hp: 70, at: 45, df: 40, sa: 45, sd: 40, sp: 75 },
        weightkg: 60.2,
        nfe: true,
        abilities: { 0: 'Water Veil' },
    },
    Flamigo: {
        types: ['Flying', 'Fighting'],
        bs: { hp: 82, at: 115, df: 74, sa: 75, sd: 64, sp: 90 },
        weightkg: 37,
        abilities: { 0: 'Scrappy' },
    },
    Flittle: {
        types: ['Psychic'],
        bs: { hp: 30, at: 35, df: 30, sa: 55, sd: 30, sp: 75 },
        weightkg: 1.5,
        nfe: true,
        abilities: { 0: 'Anticipation' },
    },
    Floragato: {
        types: ['Grass'],
        bs: { hp: 61, at: 80, df: 63, sa: 60, sd: 63, sp: 83 },
        weightkg: 12.2,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    'Flutter Mane': {
        types: ['Ghost', 'Fairy'],
        bs: { hp: 55, at: 55, df: 55, sa: 135, sd: 135, sp: 135 },
        weightkg: 4,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Frigibax: {
        types: ['Dragon', 'Ice'],
        bs: { hp: 65, at: 75, df: 45, sa: 35, sd: 45, sp: 55 },
        weightkg: 17,
        nfe: true,
        abilities: { 0: 'Thermal Exchange' },
    },
    Fuecoco: {
        types: ['Fire'],
        bs: { hp: 67, at: 45, df: 59, sa: 63, sd: 40, sp: 36 },
        weightkg: 9.8,
        nfe: true,
        abilities: { 0: 'Blaze' },
    },
    Garganacl: {
        types: ['Rock'],
        bs: { hp: 100, at: 100, df: 130, sa: 45, sd: 90, sp: 35 },
        weightkg: 240,
        abilities: { 0: 'Purifying Salt' },
    },
    Gholdengo: {
        types: ['Steel', 'Ghost'],
        bs: { hp: 87, at: 60, df: 95, sa: 133, sd: 91, sp: 84 },
        weightkg: 30,
        gender: 'N',
        abilities: { 0: 'Good as Gold' },
    },
    Gimmighoul: {
        types: ['Ghost'],
        bs: { hp: 45, at: 30, df: 70, sa: 75, sd: 70, sp: 10 },
        weightkg: 5,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Rattled' },
        otherFormes: ['Gimmighoul-Roaming'],
    },
    'Gimmighoul-Roaming': {
        types: ['Ghost'],
        bs: { hp: 45, at: 30, df: 25, sa: 75, sd: 45, sp: 80 },
        weightkg: 0.1,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Run Away' },
        baseSpecies: 'Gimmighoul',
    },
    Glimmet: {
        types: ['Rock', 'Poison'],
        bs: { hp: 48, at: 35, df: 42, sa: 105, sd: 60, sp: 60 },
        weightkg: 8,
        nfe: true,
        abilities: { 0: 'Toxic Debris' },
    },
    Glimmora: {
        types: ['Rock', 'Poison'],
        bs: { hp: 83, at: 55, df: 90, sa: 130, sd: 81, sp: 86 },
        weightkg: 45,
        abilities: { 0: 'Toxic Debris' },
    },
    'Gouging Fire': {
        types: ['Fire', 'Dragon'],
        bs: { hp: 105, at: 115, df: 121, sa: 65, sd: 93, sp: 91 },
        weightkg: 590,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Grafaiai: {
        types: ['Poison', 'Normal'],
        bs: { hp: 63, at: 95, df: 65, sa: 80, sd: 72, sp: 110 },
        weightkg: 27.2,
        abilities: { 0: 'Unburden' },
    },
    'Great Tusk': {
        types: ['Ground', 'Fighting'],
        bs: { hp: 115, at: 131, df: 131, sa: 53, sd: 53, sp: 87 },
        weightkg: 320,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Greavard: {
        types: ['Ghost'],
        bs: { hp: 50, at: 61, df: 60, sa: 30, sd: 55, sp: 34 },
        weightkg: 35,
        nfe: true,
        abilities: { 0: 'Pickup' },
    },
    Hemogoblin: {
        types: ['Fairy', 'Fire'],
        bs: { hp: 90, at: 96, df: 87, sa: 96, sd: 89, sp: 55 },
        weightkg: 85,
        abilities: { 0: 'Pixilate' },
    },
    Houndstone: {
        types: ['Ghost'],
        bs: { hp: 72, at: 101, df: 100, sa: 50, sd: 97, sp: 68 },
        weightkg: 15,
        abilities: { 0: 'Sand Rush' },
    },
    Hydrapple: {
        types: ['Grass', 'Dragon'],
        bs: { hp: 106, at: 80, df: 110, sa: 120, sd: 80, sp: 44 },
        weightkg: 93,
        abilities: { 0: 'Supersweet Syrup' },
    },
    'Iron Bundle': {
        types: ['Ice', 'Water'],
        bs: { hp: 56, at: 80, df: 114, sa: 124, sd: 60, sp: 136 },
        weightkg: 11,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Boulder': {
        types: ['Rock', 'Psychic'],
        bs: { hp: 90, at: 120, df: 80, sa: 68, sd: 108, sp: 124 },
        weightkg: 162.5,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Crown': {
        types: ['Steel', 'Psychic'],
        bs: { hp: 90, at: 72, df: 100, sa: 122, sd: 108, sp: 98 },
        weightkg: 156,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Hands': {
        types: ['Fighting', 'Electric'],
        bs: { hp: 154, at: 140, df: 108, sa: 50, sd: 68, sp: 50 },
        weightkg: 380.7,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Jugulis': {
        types: ['Dark', 'Flying'],
        bs: { hp: 94, at: 80, df: 86, sa: 122, sd: 80, sp: 108 },
        weightkg: 111,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Leaves': {
        types: ['Grass', 'Psychic'],
        bs: { hp: 90, at: 130, df: 88, sa: 70, sd: 108, sp: 104 },
        weightkg: 125,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Moth': {
        types: ['Fire', 'Poison'],
        bs: { hp: 80, at: 70, df: 60, sa: 140, sd: 110, sp: 110 },
        weightkg: 36,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Thorns': {
        types: ['Rock', 'Electric'],
        bs: { hp: 100, at: 134, df: 110, sa: 70, sd: 84, sp: 72 },
        weightkg: 303,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Treads': {
        types: ['Ground', 'Steel'],
        bs: { hp: 90, at: 112, df: 120, sa: 72, sd: 70, sp: 106 },
        weightkg: 240,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    'Iron Valiant': {
        types: ['Fairy', 'Fighting'],
        bs: { hp: 74, at: 130, df: 90, sa: 120, sd: 60, sp: 116 },
        weightkg: 35,
        gender: 'N',
        abilities: { 0: 'Quark Drive' },
    },
    Kilowattrel: {
        types: ['Electric', 'Flying'],
        bs: { hp: 70, at: 70, df: 60, sa: 105, sd: 60, sp: 125 },
        weightkg: 38.6,
        abilities: { 0: 'Wind Power' },
    },
    Kingambit: {
        types: ['Dark', 'Steel'],
        bs: { hp: 100, at: 135, df: 120, sa: 60, sd: 85, sp: 50 },
        weightkg: 120,
        abilities: { 0: 'Defiant' },
    },
    Klawf: {
        types: ['Rock'],
        bs: { hp: 70, at: 100, df: 115, sa: 35, sd: 55, sp: 75 },
        weightkg: 79,
        abilities: { 0: 'Anger Shell' },
    },
    Koraidon: {
        types: ['Fighting', 'Dragon'],
        bs: { hp: 100, at: 135, df: 115, sa: 85, sd: 100, sp: 135 },
        weightkg: 303,
        gender: 'N',
        abilities: { 0: 'Orichalcum Pulse' },
    },
    Lechonk: {
        types: ['Normal'],
        bs: { hp: 54, at: 45, df: 40, sa: 35, sd: 45, sp: 35 },
        weightkg: 10.2,
        nfe: true,
        abilities: { 0: 'Aroma Veil' },
    },
    Lokix: {
        types: ['Bug', 'Dark'],
        bs: { hp: 71, at: 102, df: 78, sa: 52, sd: 55, sp: 92 },
        weightkg: 17.5,
        abilities: { 0: 'Swarm' },
    },
    Mabosstiff: {
        types: ['Dark'],
        bs: { hp: 80, at: 120, df: 90, sa: 60, sd: 70, sp: 85 },
        weightkg: 61,
        abilities: { 0: 'Intimidate' },
    },
    Maschiff: {
        types: ['Dark'],
        bs: { hp: 60, at: 78, df: 60, sa: 40, sd: 51, sp: 51 },
        weightkg: 16,
        nfe: true,
        abilities: { 0: 'Intimidate' },
    },
    Maushold: {
        types: ['Normal'],
        bs: { hp: 74, at: 75, df: 70, sa: 65, sd: 75, sp: 111 },
        weightkg: 2.3,
        gender: 'N',
        abilities: { 0: 'Friend Guard' },
        otherFormes: ['Maushold-Four'],
    },
    'Maushold-Four': {
        types: ['Normal'],
        bs: { hp: 74, at: 75, df: 70, sa: 65, sd: 75, sp: 111 },
        weightkg: 2.8,
        gender: 'N',
        abilities: { 0: 'Friend Guard' },
        baseSpecies: 'Maushold',
    },
    Meowscarada: {
        types: ['Grass', 'Dark'],
        bs: { hp: 76, at: 110, df: 70, sa: 81, sd: 70, sp: 123 },
        weightkg: 31.2,
        abilities: { 0: 'Overgrow' },
    },
    Miraidon: {
        types: ['Electric', 'Dragon'],
        bs: { hp: 100, at: 85, df: 100, sa: 135, sd: 115, sp: 135 },
        weightkg: 240,
        gender: 'N',
        abilities: { 0: 'Hadron Engine' },
    },
    Munkidori: {
        types: ['Poison', 'Psychic'],
        bs: { hp: 88, at: 75, df: 66, sa: 130, sd: 90, sp: 106 },
        weightkg: 12.2,
        gender: 'M',
        abilities: { 0: 'Toxic Chain' },
    },
    Nacli: {
        types: ['Rock'],
        bs: { hp: 55, at: 55, df: 75, sa: 35, sd: 35, sp: 25 },
        weightkg: 16,
        nfe: true,
        abilities: { 0: 'Purifying Salt' },
    },
    Naclstack: {
        types: ['Rock'],
        bs: { hp: 60, at: 60, df: 100, sa: 35, sd: 65, sp: 35 },
        weightkg: 105,
        nfe: true,
        abilities: { 0: 'Purifying Salt' },
    },
    Nymble: {
        types: ['Bug'],
        bs: { hp: 33, at: 46, df: 40, sa: 21, sd: 25, sp: 45 },
        weightkg: 1,
        nfe: true,
        abilities: { 0: 'Swarm' },
    },
    Obliteryx: {
        types: ['Dark', 'Flying'],
        bs: { hp: 102, at: 128, df: 126, sa: 45, sd: 90, sp: 64 },
        weightkg: 62,
        abilities: { 0: 'Opportunist' },
    },
    Ogerpon: {
        types: ['Grass'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Defiant' },
        otherFormes: [
            'Ogerpon-Cornerstone', 'Ogerpon-Cornerstone-Tera',
            'Ogerpon-Hearthflame', 'Ogerpon-Hearthflame-Tera',
            'Ogerpon-Teal-Tera',
            'Ogerpon-Wellspring', 'Ogerpon-Wellspring-Tera',
        ],
    },
    'Ogerpon-Cornerstone': {
        types: ['Grass', 'Rock'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Sturdy' },
        baseSpecies: 'Ogerpon',
    },
    'Ogerpon-Cornerstone-Tera': {
        types: ['Grass', 'Rock'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Embody Aspect (Cornerstone)' },
        baseSpecies: 'Ogerpon',
    },
    'Ogerpon-Hearthflame': {
        types: ['Grass', 'Fire'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Mold Breaker' },
        baseSpecies: 'Ogerpon',
    },
    'Ogerpon-Hearthflame-Tera': {
        types: ['Grass', 'Fire'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Embody Aspect (Hearthflame)' },
        baseSpecies: 'Ogerpon',
    },
    'Ogerpon-Teal-Tera': {
        types: ['Grass'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Embody Aspect (Teal)' },
        baseSpecies: 'Ogerpon',
    },
    'Ogerpon-Wellspring': {
        types: ['Grass', 'Water'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Water Absorb' },
        baseSpecies: 'Ogerpon',
    },
    'Ogerpon-Wellspring-Tera': {
        types: ['Grass', 'Water'],
        bs: { hp: 80, at: 120, df: 84, sa: 60, sd: 96, sp: 110 },
        weightkg: 39.8,
        gender: 'F',
        abilities: { 0: 'Embody Aspect (Wellspring)' },
        baseSpecies: 'Ogerpon',
    },
    Oinkologne: {
        types: ['Normal'],
        bs: { hp: 110, at: 100, df: 75, sa: 59, sd: 80, sp: 65 },
        weightkg: 120,
        gender: 'M',
        abilities: { 0: 'Lingering Aroma' },
        otherFormes: ['Oinkologne-F'],
    },
    'Oinkologne-F': {
        types: ['Normal'],
        bs: { hp: 115, at: 90, df: 70, sa: 59, sd: 90, sp: 65 },
        weightkg: 120,
        gender: 'F',
        abilities: { 0: 'Aroma Veil' },
        baseSpecies: 'Oinkologne',
    },
    Okidogi: {
        types: ['Poison', 'Fighting'],
        bs: { hp: 88, at: 128, df: 115, sa: 58, sd: 86, sp: 80 },
        weightkg: 92,
        gender: 'M',
        abilities: { 0: 'Toxic Chain' },
    },
    Orthworm: {
        types: ['Steel'],
        bs: { hp: 70, at: 85, df: 145, sa: 60, sd: 55, sp: 65 },
        weightkg: 310,
        abilities: { 0: 'Earth Eater' },
    },
    Palafin: {
        types: ['Water'],
        bs: { hp: 100, at: 70, df: 72, sa: 53, sd: 62, sp: 100 },
        weightkg: 60.2,
        abilities: { 0: 'Zero to Hero' },
        otherFormes: ['Palafin-Hero'],
    },
    'Palafin-Hero': {
        types: ['Water'],
        bs: { hp: 100, at: 160, df: 97, sa: 106, sd: 87, sp: 100 },
        weightkg: 97.4,
        abilities: { 0: 'Zero to Hero' },
        baseSpecies: 'Palafin',
    },
    Pawmi: {
        types: ['Electric'],
        bs: { hp: 45, at: 50, df: 20, sa: 40, sd: 25, sp: 60 },
        weightkg: 2.5,
        nfe: true,
        abilities: { 0: 'Static' },
    },
    Pawmo: {
        types: ['Electric', 'Fighting'],
        bs: { hp: 60, at: 75, df: 40, sa: 50, sd: 40, sp: 85 },
        weightkg: 6.5,
        nfe: true,
        abilities: { 0: 'Volt Absorb' },
    },
    Pawmot: {
        types: ['Electric', 'Fighting'],
        bs: { hp: 70, at: 115, df: 70, sa: 70, sd: 60, sp: 105 },
        weightkg: 41,
        abilities: { 0: 'Volt Absorb' },
    },
    Pecharunt: {
        types: ['Poison', 'Ghost'],
        bs: { hp: 88, at: 88, df: 160, sa: 88, sd: 88, sp: 88 },
        weightkg: 0.3,
        gender: 'N',
        abilities: { 0: 'Poison Puppeteer' },
    },
    Poltchageist: {
        types: ['Grass', 'Ghost'],
        bs: { hp: 40, at: 45, df: 45, sa: 74, sd: 54, sp: 50 },
        weightkg: 1.1,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Hospitality' },
        otherFormes: ['Poltchageist-Artisan'],
    },
    'Poltchageist-Artisan': {
        types: ['Grass', 'Ghost'],
        bs: { hp: 40, at: 45, df: 45, sa: 74, sd: 54, sp: 50 },
        weightkg: 1.1,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Hospitality' },
        baseSpecies: 'Poltchageist',
    },
    Quaquaval: {
        types: ['Water', 'Fighting'],
        bs: { hp: 85, at: 120, df: 80, sa: 85, sd: 75, sp: 85 },
        weightkg: 61.9,
        abilities: { 0: 'Torrent' },
    },
    Quaxly: {
        types: ['Water'],
        bs: { hp: 55, at: 65, df: 45, sa: 50, sd: 45, sp: 50 },
        weightkg: 6.1,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Quaxwell: {
        types: ['Water'],
        bs: { hp: 70, at: 85, df: 65, sa: 65, sd: 60, sp: 65 },
        weightkg: 21.5,
        nfe: true,
        abilities: { 0: 'Torrent' },
    },
    Rabsca: {
        types: ['Bug', 'Psychic'],
        bs: { hp: 75, at: 50, df: 85, sa: 115, sd: 100, sp: 45 },
        weightkg: 3.5,
        abilities: { 0: 'Synchronize' },
    },
    'Raging Bolt': {
        types: ['Electric', 'Dragon'],
        bs: { hp: 125, at: 73, df: 91, sa: 137, sd: 89, sp: 75 },
        weightkg: 480,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Ramnarok: {
        types: ['Fire', 'Steel'],
        bs: { hp: 110, at: 56, df: 104, sa: 111, sd: 134, sp: 85 },
        weightkg: 250,
        gender: 'N',
        abilities: { 0: 'No Guard' },
        otherFormes: ['Ramnarok-Radiant'],
    },
    'Ramnarok-Radiant': {
        types: ['Fire', 'Ice'],
        bs: { hp: 110, at: 56, df: 85, sa: 141, sd: 54, sp: 154 },
        weightkg: 182,
        gender: 'N',
        abilities: { 0: 'No Guard' },
        baseSpecies: 'Ramnarok',
    },
    Rellor: {
        types: ['Bug'],
        bs: { hp: 41, at: 50, df: 60, sa: 31, sd: 58, sp: 30 },
        weightkg: 1,
        nfe: true,
        abilities: { 0: 'Compound Eyes' },
    },
    Revavroom: {
        types: ['Steel', 'Poison'],
        bs: { hp: 80, at: 119, df: 90, sa: 54, sd: 67, sp: 90 },
        weightkg: 120,
        abilities: { 0: 'Overcoat' },
    },
    'Roaring Moon': {
        types: ['Dragon', 'Dark'],
        bs: { hp: 105, at: 139, df: 71, sa: 55, sd: 101, sp: 119 },
        weightkg: 380,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    'Sandy Shocks': {
        types: ['Electric', 'Ground'],
        bs: { hp: 85, at: 81, df: 97, sa: 121, sd: 85, sp: 101 },
        weightkg: 60,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Scattervein: {
        types: ['Fairy'],
        bs: { hp: 75, at: 74, df: 87, sa: 62, sd: 89, sp: 63 },
        weightkg: 25,
        nfe: true,
        abilities: { 0: 'Pixilate' },
    },
    Scovillain: {
        types: ['Grass', 'Fire'],
        bs: { hp: 65, at: 108, df: 65, sa: 108, sd: 65, sp: 75 },
        weightkg: 15,
        abilities: { 0: 'Chlorophyll' },
    },
    'Scream Tail': {
        types: ['Fairy', 'Psychic'],
        bs: { hp: 115, at: 65, df: 99, sa: 65, sd: 115, sp: 111 },
        weightkg: 8,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Shox: {
        types: ['Electric', 'Normal'],
        bs: { hp: 136, at: 55, df: 87, sa: 108, sd: 108, sp: 56 },
        weightkg: 99.9,
        abilities: { 0: 'Electromorphosis' },
    },
    Shroodle: {
        types: ['Poison', 'Normal'],
        bs: { hp: 40, at: 65, df: 35, sa: 40, sd: 35, sp: 75 },
        weightkg: 0.7,
        nfe: true,
        abilities: { 0: 'Unburden' },
    },
    'Sinistcha': {
        types: ['Grass', 'Ghost'],
        bs: { hp: 71, at: 60, df: 106, sa: 121, sd: 80, sp: 70 },
        weightkg: 2.2,
        gender: 'N',
        abilities: { 0: 'Hospitality' },
        otherFormes: ['Sinistcha-Masterpiece'],
    },
    'Sinistcha-Masterpiece': {
        types: ['Grass', 'Ghost'],
        bs: { hp: 71, at: 60, df: 106, sa: 121, sd: 80, sp: 70 },
        weightkg: 2.2,
        gender: 'N',
        abilities: { 0: 'Hospitality' },
        baseSpecies: 'Sinistcha',
    },
    Skeledirge: {
        types: ['Fire', 'Ghost'],
        bs: { hp: 104, at: 75, df: 100, sa: 110, sd: 75, sp: 66 },
        weightkg: 326.5,
        abilities: { 0: 'Blaze' },
    },
    'Slither Wing': {
        types: ['Bug', 'Fighting'],
        bs: { hp: 85, at: 135, df: 79, sa: 85, sd: 105, sp: 81 },
        weightkg: 92,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Smoliv: {
        types: ['Grass', 'Normal'],
        bs: { hp: 41, at: 35, df: 45, sa: 58, sd: 51, sp: 30 },
        weightkg: 6.5,
        nfe: true,
        abilities: { 0: 'Early Bird' },
    },
    Spidops: {
        types: ['Bug'],
        bs: { hp: 60, at: 79, df: 92, sa: 52, sd: 86, sp: 35 },
        weightkg: 16.5,
        abilities: { 0: 'Insomnia' },
    },
    Sprigatito: {
        types: ['Grass'],
        bs: { hp: 40, at: 61, df: 54, sa: 45, sd: 45, sp: 65 },
        weightkg: 4.1,
        nfe: true,
        abilities: { 0: 'Overgrow' },
    },
    Squawkabilly: {
        types: ['Normal', 'Flying'],
        bs: { hp: 82, at: 96, df: 51, sa: 45, sd: 51, sp: 92 },
        weightkg: 2.4,
        abilities: { 0: 'Intimidate' },
        otherFormes: ['Squawkabilly-Blue', 'Squawkabilly-White', 'Squawkabilly-Yellow'],
    },
    'Squawkabilly-Blue': {
        types: ['Normal', 'Flying'],
        bs: { hp: 82, at: 96, df: 51, sa: 45, sd: 51, sp: 92 },
        weightkg: 2.4,
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Squawkabilly',
    },
    'Squawkabilly-White': {
        types: ['Normal', 'Flying'],
        bs: { hp: 82, at: 96, df: 51, sa: 45, sd: 51, sp: 92 },
        weightkg: 2.4,
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Squawkabilly',
    },
    'Squawkabilly-Yellow': {
        types: ['Normal', 'Flying'],
        bs: { hp: 82, at: 96, df: 51, sa: 45, sd: 51, sp: 92 },
        weightkg: 2.4,
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Squawkabilly',
    },
    Tadbulb: {
        types: ['Electric'],
        bs: { hp: 61, at: 31, df: 41, sa: 59, sd: 35, sp: 45 },
        weightkg: 0.4,
        nfe: true,
        abilities: { 0: 'Own Tempo' },
    },
    Tandemaus: {
        types: ['Normal'],
        bs: { hp: 50, at: 50, df: 45, sa: 40, sd: 45, sp: 75 },
        weightkg: 1.8,
        gender: 'N',
        nfe: true,
        abilities: { 0: 'Run Away' },
    },
    Tarountula: {
        types: ['Bug'],
        bs: { hp: 35, at: 41, df: 45, sa: 29, sd: 40, sp: 20 },
        weightkg: 4,
        nfe: true,
        abilities: { 0: 'Insomnia' },
    },
    Tatsugiri: {
        types: ['Dragon', 'Water'],
        bs: { hp: 68, at: 50, df: 60, sa: 120, sd: 95, sp: 82 },
        weightkg: 8,
        abilities: { 0: 'Commander' },
        otherFormes: ['Tatsugiri-Droopy', 'Tatsugiri-Stretchy'],
    },
    'Tatsugiri-Droopy': {
        types: ['Dragon', 'Water'],
        bs: { hp: 68, at: 50, df: 60, sa: 120, sd: 95, sp: 82 },
        weightkg: 8,
        abilities: { 0: 'Commander' },
        baseSpecies: 'Tatsugiri',
    },
    'Tatsugiri-Stretchy': {
        types: ['Dragon', 'Water'],
        bs: { hp: 68, at: 50, df: 60, sa: 120, sd: 95, sp: 82 },
        weightkg: 8,
        abilities: { 0: 'Commander' },
        baseSpecies: 'Tatsugiri',
    },
    'Tauros-Paldea-Aqua': {
        types: ['Fighting', 'Water'],
        bs: { hp: 75, at: 110, df: 105, sa: 30, sd: 70, sp: 100 },
        weightkg: 110,
        gender: 'M',
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Tauros',
    },
    'Tauros-Paldea-Blaze': {
        types: ['Fighting', 'Fire'],
        bs: { hp: 75, at: 110, df: 105, sa: 30, sd: 70, sp: 100 },
        weightkg: 85,
        gender: 'M',
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Tauros',
    },
    'Tauros-Paldea-Combat': {
        types: ['Fighting'],
        bs: { hp: 75, at: 110, df: 105, sa: 30, sd: 70, sp: 100 },
        weightkg: 115,
        gender: 'M',
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Tauros',
    },
    'Terapagos': {
        types: ['Normal'],
        bs: { hp: 90, at: 65, df: 85, sa: 65, sd: 85, sp: 60 },
        weightkg: 6.5,
        abilities: { 0: 'Tera Shift' },
        otherFormes: ['Terapagos-Stellar', 'Terapagos-Terastal'],
    },
    'Terapagos-Stellar': {
        types: ['Normal'],
        bs: { hp: 160, at: 105, df: 110, sa: 130, sd: 110, sp: 85 },
        weightkg: 77,
        abilities: { 0: 'Teraform Zero' },
        baseSpecies: 'Terapagos',
    },
    'Terapagos-Terastal': {
        types: ['Normal'],
        bs: { hp: 95, at: 95, df: 110, sa: 105, sd: 110, sp: 85 },
        weightkg: 16,
        abilities: { 0: 'Tera Shell' },
        baseSpecies: 'Terapagos',
    },
    'Ting-Lu': {
        types: ['Dark', 'Ground'],
        bs: { hp: 155, at: 110, df: 125, sa: 55, sd: 80, sp: 45 },
        weightkg: 699.7,
        gender: 'N',
        abilities: { 0: 'Vessel of Ruin' },
    },
    Tinkatink: {
        types: ['Fairy', 'Steel'],
        bs: { hp: 50, at: 45, df: 45, sa: 35, sd: 64, sp: 58 },
        weightkg: 8.9,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Mold Breaker' },
    },
    Tinkaton: {
        types: ['Fairy', 'Steel'],
        bs: { hp: 85, at: 75, df: 77, sa: 70, sd: 105, sp: 94 },
        weightkg: 112.8,
        gender: 'F',
        abilities: { 0: 'Mold Breaker' },
    },
    Tinkatuff: {
        types: ['Fairy', 'Steel'],
        bs: { hp: 65, at: 55, df: 55, sa: 45, sd: 82, sp: 78 },
        weightkg: 59.1,
        gender: 'F',
        nfe: true,
        abilities: { 0: 'Mold Breaker' },
    },
    Toedscool: {
        types: ['Ground', 'Grass'],
        bs: { hp: 40, at: 40, df: 35, sa: 50, sd: 100, sp: 70 },
        weightkg: 33,
        nfe: true,
        abilities: { 0: 'Mycelium Might' },
    },
    Toedscruel: {
        types: ['Ground', 'Grass'],
        bs: { hp: 80, at: 70, df: 65, sa: 80, sd: 120, sp: 100 },
        weightkg: 58,
        abilities: { 0: 'Mycelium Might' },
    },
    'Ursaluna-Bloodmoon': {
        types: ['Ground', 'Normal'],
        bs: { hp: 113, at: 70, df: 120, sa: 135, sd: 65, sp: 52 },
        weightkg: 333,
        gender: 'M',
        abilities: { 0: 'Mind\'s Eye' },
        baseSpecies: 'Ursaluna',
    },
    Varoom: {
        types: ['Steel', 'Poison'],
        bs: { hp: 45, at: 70, df: 63, sa: 30, sd: 45, sp: 47 },
        weightkg: 35,
        nfe: true,
        abilities: { 0: 'Overcoat' },
    },
    Veluza: {
        types: ['Water', 'Psychic'],
        bs: { hp: 90, at: 102, df: 73, sa: 78, sd: 65, sp: 70 },
        weightkg: 90,
        abilities: { 0: 'Mold Breaker' },
    },
    'Walking Wake': {
        types: ['Water', 'Dragon'],
        bs: { hp: 99, at: 83, df: 91, sa: 125, sd: 83, sp: 109 },
        weightkg: 280,
        gender: 'N',
        abilities: { 0: 'Protosynthesis' },
    },
    Wattrel: {
        types: ['Electric', 'Flying'],
        bs: { hp: 40, at: 40, df: 35, sa: 55, sd: 40, sp: 70 },
        weightkg: 3.6,
        nfe: true,
        abilities: { 0: 'Wind Power' },
    },
    Wiglett: {
        types: ['Water'],
        bs: { hp: 10, at: 55, df: 25, sa: 35, sd: 25, sp: 95 },
        weightkg: 1.8,
        nfe: true,
        abilities: { 0: 'Gooey' },
    },
    'Wo-Chien': {
        types: ['Dark', 'Grass'],
        bs: { hp: 85, at: 85, df: 100, sa: 95, sd: 135, sp: 70 },
        weightkg: 74.2,
        gender: 'N',
        abilities: { 0: 'Tablets of Ruin' },
    },
    'Wooper-Paldea': {
        types: ['Poison', 'Ground'],
        bs: { hp: 55, at: 45, df: 45, sa: 25, sd: 25, sp: 15 },
        weightkg: 11,
        nfe: true,
        abilities: { 0: 'Poison Point' },
        baseSpecies: 'Wooper',
    },
    Wugtrio: {
        types: ['Water'],
        bs: { hp: 35, at: 100, df: 50, sa: 50, sd: 70, sp: 120 },
        weightkg: 5.4,
        abilities: { 0: 'Gooey' },
    },
};
const ZA_PATCH = {
    Absol: { otherFormes: ['Absol-Mega', 'Absol-Mega-Z'] },
    Barbaracle: { otherFormes: ['Barbaracle-Mega'] },
    Baxcalibur: { otherFormes: ['Baxcalibur-Mega'] },
    Chandelure: { otherFormes: ['Chandelure-Mega'] },
    Chesnaught: { otherFormes: ['Chesnaught-Mega'] },
    Chimecho: { otherFormes: ['Chimecho-Mega'] },
    Clefable: { otherFormes: ['Clefable-Mega'] },
    Crabominable: { otherFormes: ['Crabominable-Mega'] },
    Darkrai: { otherFormes: ['Darkrai-Mega'] },
    Delphox: { otherFormes: ['Delphox-Mega'] },
    Dragalge: { otherFormes: ['Dragalge-Mega'] },
    Dragonite: { otherFormes: ['Dragonite-Mega'] },
    Drampa: { otherFormes: ['Drampa-Mega'] },
    Eelektross: { otherFormes: ['Eelektross-Mega'] },
    Emboar: { otherFormes: ['Emboar-Mega'] },
    Excadrill: { otherFormes: ['Excadrill-Mega'] },
    Falinks: { otherFormes: ['Falinks-Mega'] },
    Feraligatr: { otherFormes: ['Feraligatr-Mega'] },
    Floette: { otherFormes: ['Floette-Eternal', 'Floette-Mega'] },
    Froslass: { otherFormes: ['Froslass-Mega'] },
    Garchomp: { otherFormes: ['Garchomp-Mega', 'Garchomp-Mega-Z'] },
    Glimmora: { otherFormes: ['Glimmora-Mega'] },
    Golisopod: { otherFormes: ['Golisopod-Mega'] },
    Golurk: { otherFormes: ['Golurk-Mega'] },
    Greninja: { otherFormes: ['Greninja-Ash', 'Greninja-Bond', 'Greninja-Mega'] },
    Hawlucha: { otherFormes: ['Hawlucha-Mega'] },
    Heatran: { otherFormes: ['Heatran-Mega'] },
    Lucario: { otherFormes: ['Lucario-Mega', 'Lucario-Mega-Z'] },
    Magearna: { otherFormes: ['Magearna-Mega', 'Magearna-Original', 'Magearna-Original-Mega'] },
    Malamar: { otherFormes: ['Malamar-Mega'] },
    Meganium: { otherFormes: ['Meganium-Mega'] },
    Meowstic: { otherFormes: ['Meowstic-F', 'Meowstic-F-Mega', 'Meowstic-M-Mega'] },
    Pyroar: { otherFormes: ['Pyroar-Mega'] },
    Raichu: { otherFormes: ['Raichu-Alola', 'Raichu-Mega-X', 'Raichu-Mega-Y'] },
    Scolipede: { otherFormes: ['Scolipede-Mega'] },
    Scovillain: { otherFormes: ['Scovillain-Mega'] },
    Scrafty: { otherFormes: ['Scrafty-Mega'] },
    Skarmory: { otherFormes: ['Skarmory-Mega'] },
    Staraptor: { otherFormes: ['Staraptor-Mega'] },
    Starmie: { otherFormes: ['Starmie-Mega'] },
    Tatsugiri: {
        otherFormes: [
            'Tatsugiri-Curly-Mega',
            'Tatsugiri-Droopy',
            'Tatsugiri-Droopy-Mega',
            'Tatsugiri-Stretchy',
            'Tatsugiri-Stretchy-Mega',
        ],
    },
    Victreebel: { otherFormes: ['Victreebel-Mega'] },
    Zeraora: { otherFormes: ['Zeraora-Mega'] },
    Zygarde: { otherFormes: ['Zygarde-10%', 'Zygarde-Complete', 'Zygarde-Mega'] },
    'Absol-Mega-Z': {
        types: ['Dark', 'Ghost'],
        bs: { hp: 65, at: 154, df: 60, sa: 75, sd: 60, sp: 151 },
        weightkg: 49.0,
        abilities: { 0: 'Sharpness' },
        baseSpecies: 'Absol',
    },
    'Barbaracle-Mega': {
        types: ['Rock', 'Fighting'],
        bs: { hp: 72, at: 140, df: 130, sa: 64, sd: 106, sp: 88 },
        weightkg: 100.0,
        abilities: { 0: 'Tough Claws' },
        baseSpecies: 'Barbaracle',
    },
    'Baxcalibur-Mega': {
        types: ['Dragon', 'Ice'],
        bs: { hp: 115, at: 175, df: 117, sa: 105, sd: 101, sp: 87 },
        weightkg: 315.0,
        abilities: { 0: 'Thermal Exchange' },
        baseSpecies: 'Baxcalibur',
    },
    'Chandelure-Mega': {
        types: ['Ghost', 'Fire'],
        bs: { hp: 60, at: 75, df: 110, sa: 175, sd: 110, sp: 90 },
        weightkg: 69.6,
        abilities: { 0: 'Infiltrator' },
        baseSpecies: 'Chandelure',
    },
    'Chesnaught-Mega': {
        types: ['Grass', 'Fighting'],
        bs: { hp: 88, at: 137, df: 172, sa: 74, sd: 115, sp: 44 },
        weightkg: 90.0,
        abilities: { 0: 'Bulletproof' },
        baseSpecies: 'Chesnaught',
    },
    'Chimecho-Mega': {
        types: ['Psychic', 'Steel'],
        bs: { hp: 75, at: 50, df: 110, sa: 135, sd: 120, sp: 65 },
        weightkg: 8.0,
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Chimecho',
    },
    'Clefable-Mega': {
        types: ['Fairy', 'Flying'],
        bs: { hp: 95, at: 80, df: 93, sa: 135, sd: 110, sp: 70 },
        weightkg: 42.3,
        abilities: { 0: 'Magic Bounce' },
        baseSpecies: 'Clefable',
    },
    'Crabominable-Mega': {
        types: ['Fighting', 'Ice'],
        bs: { hp: 97, at: 157, df: 122, sa: 62, sd: 107, sp: 33 },
        weightkg: 252.8,
        abilities: { 0: 'Iron Fist' },
        baseSpecies: 'Crabominable',
    },
    'Darkrai-Mega': {
        types: ['Dark'],
        bs: { hp: 70, at: 120, df: 130, sa: 165, sd: 130, sp: 85 },
        weightkg: 240.0,
        gender: 'N',
        abilities: { 0: 'Bad Dreams' },
        baseSpecies: 'Darkrai',
    },
    'Delphox-Mega': {
        types: ['Fire', 'Psychic'],
        bs: { hp: 75, at: 69, df: 72, sa: 159, sd: 125, sp: 134 },
        weightkg: 39.0,
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Delphox',
    },
    'Dragalge-Mega': {
        types: ['Poison', 'Dragon'],
        bs: { hp: 65, at: 85, df: 105, sa: 132, sd: 163, sp: 44 },
        weightkg: 100.3,
        abilities: { 0: 'Regenerator' },
        baseSpecies: 'Dragalge',
    },
    'Dragonite-Mega': {
        types: ['Dragon', 'Flying'],
        bs: { hp: 91, at: 124, df: 115, sa: 145, sd: 125, sp: 100 },
        weightkg: 290.0,
        abilities: { 0: 'Multiscale' },
        baseSpecies: 'Dragonite',
    },
    'Drampa-Mega': {
        types: ['Normal', 'Dragon'],
        bs: { hp: 78, at: 85, df: 110, sa: 160, sd: 116, sp: 36 },
        weightkg: 240.5,
        abilities: { 0: 'Berserk' },
        baseSpecies: 'Drampa',
    },
    'Eelektross-Mega': {
        types: ['Electric'],
        bs: { hp: 85, at: 145, df: 80, sa: 135, sd: 90, sp: 80 },
        weightkg: 180.0,
        abilities: { 0: 'Eelevate' },
        baseSpecies: 'Eelektross',
    },
    'Emboar-Mega': {
        types: ['Fire', 'Fighting'],
        bs: { hp: 110, at: 148, df: 75, sa: 110, sd: 110, sp: 75 },
        weightkg: 180.3,
        abilities: { 0: 'Mold Breaker' },
        baseSpecies: 'Emboar',
    },
    'Excadrill-Mega': {
        types: ['Ground', 'Steel'],
        bs: { hp: 110, at: 165, df: 100, sa: 65, sd: 65, sp: 103 },
        weightkg: 60.0,
        abilities: { 0: 'Piercing Drill' },
        baseSpecies: 'Excadrill',
    },
    'Falinks-Mega': {
        types: ['Fighting'],
        bs: { hp: 65, at: 135, df: 135, sa: 70, sd: 65, sp: 100 },
        weightkg: 99.0,
        gender: 'N',
        abilities: { 0: 'Defiant' },
        baseSpecies: 'Falinks',
    },
    'Feraligatr-Mega': {
        types: ['Water', 'Dragon'],
        bs: { hp: 85, at: 160, df: 125, sa: 89, sd: 93, sp: 78 },
        weightkg: 108.8,
        abilities: { 0: 'Dragonize' },
        baseSpecies: 'Feraligatr',
    },
    'Floette-Mega': {
        types: ['Fairy'],
        bs: { hp: 74, at: 85, df: 87, sa: 155, sd: 148, sp: 102 },
        weightkg: 100.8,
        gender: 'F',
        abilities: { 0: 'Fairy Aura' },
        baseSpecies: 'Floette',
    },
    'Froslass-Mega': {
        types: ['Ice', 'Ghost'],
        bs: { hp: 70, at: 80, df: 70, sa: 140, sd: 100, sp: 120 },
        weightkg: 29.6,
        gender: 'F',
        abilities: { 0: 'Snow Warning' },
        baseSpecies: 'Froslass',
    },
    'Garchomp-Mega-Z': {
        types: ['Dragon'],
        bs: { hp: 108, at: 130, df: 85, sa: 141, sd: 85, sp: 151 },
        weightkg: 99.0,
        abilities: { 0: 'Levitate' },
        baseSpecies: 'Garchomp',
    },
    'Glimmora-Mega': {
        types: ['Rock', 'Poison'],
        bs: { hp: 83, at: 90, df: 105, sa: 150, sd: 96, sp: 101 },
        weightkg: 77.0,
        abilities: { 0: 'Adaptability' },
        baseSpecies: 'Glimmora',
    },
    'Golisopod-Mega': {
        types: ['Bug', 'Steel'],
        bs: { hp: 75, at: 150, df: 175, sa: 70, sd: 120, sp: 40 },
        weightkg: 148.0,
        abilities: { 0: 'Tough Claws' },
        baseSpecies: 'Golisopod',
    },
    'Golurk-Mega': {
        types: ['Ground', 'Ghost'],
        bs: { hp: 89, at: 159, df: 105, sa: 70, sd: 105, sp: 55 },
        weightkg: 330.0,
        gender: 'N',
        abilities: { 0: 'Unseen Fist' },
        baseSpecies: 'Golurk',
    },
    'Greninja-Mega': {
        types: ['Water', 'Dark'],
        bs: { hp: 72, at: 125, df: 77, sa: 133, sd: 81, sp: 142 },
        weightkg: 40.0,
        abilities: { 0: 'Protean' },
        baseSpecies: 'Greninja',
    },
    'Hawlucha-Mega': {
        types: ['Fighting', 'Flying'],
        bs: { hp: 78, at: 137, df: 100, sa: 74, sd: 93, sp: 118 },
        weightkg: 25.0,
        abilities: { 0: 'Limber' },
        baseSpecies: 'Hawlucha',
    },
    'Heatran-Mega': {
        types: ['Fire', 'Steel'],
        bs: { hp: 91, at: 120, df: 106, sa: 175, sd: 141, sp: 67 },
        weightkg: 570.0,
        abilities: { 0: 'Water Compaction' },
        baseSpecies: 'Heatran',
    },
    'Lucario-Mega-Z': {
        types: ['Fighting', 'Steel'],
        bs: { hp: 70, at: 100, df: 70, sa: 164, sd: 70, sp: 151 },
        weightkg: 49.4,
        abilities: { 0: 'Aura Guard' },
        baseSpecies: 'Lucario',
    },
    'Magearna-Mega': {
        types: ['Steel', 'Fairy'],
        bs: { hp: 80, at: 125, df: 115, sa: 170, sd: 115, sp: 95 },
        weightkg: 248.1,
        gender: 'N',
        abilities: { 0: 'Soul-Heart' },
        baseSpecies: 'Magearna',
    },
    'Magearna-Original-Mega': {
        types: ['Steel', 'Fairy'],
        bs: { hp: 80, at: 125, df: 115, sa: 170, sd: 115, sp: 95 },
        weightkg: 248.1,
        gender: 'N',
        abilities: { 0: 'Soul-Heart' },
        baseSpecies: 'Magearna',
    },
    'Malamar-Mega': {
        types: ['Dark', 'Psychic'],
        bs: { hp: 86, at: 102, df: 88, sa: 98, sd: 120, sp: 88 },
        weightkg: 69.8,
        abilities: { 0: 'Contrary' },
        baseSpecies: 'Malamar',
    },
    'Meganium-Mega': {
        types: ['Grass', 'Fairy'],
        bs: { hp: 80, at: 92, df: 115, sa: 143, sd: 115, sp: 80 },
        weightkg: 201.0,
        abilities: { 0: 'Mega Sol' },
        baseSpecies: 'Meganium',
    },
    'Meowstic-F-Mega': {
        types: ['Psychic'],
        bs: { hp: 74, at: 48, df: 76, sa: 143, sd: 101, sp: 124 },
        weightkg: 10.1,
        gender: 'F',
        abilities: { 0: 'Trace' },
        baseSpecies: 'Meowstic',
    },
    'Meowstic-M-Mega': {
        types: ['Psychic'],
        bs: { hp: 74, at: 48, df: 76, sa: 143, sd: 101, sp: 124 },
        weightkg: 10.1,
        gender: 'M',
        abilities: { 0: 'Trace' },
        baseSpecies: 'Meowstic',
    },
    'Pyroar-Mega': {
        types: ['Fire', 'Normal'],
        bs: { hp: 86, at: 88, df: 92, sa: 129, sd: 86, sp: 126 },
        weightkg: 93.3,
        abilities: { 0: 'Fire Mane' },
        baseSpecies: 'Pyroar',
    },
    'Raichu-Mega-X': {
        types: ['Electric'],
        bs: { hp: 60, at: 135, df: 95, sa: 90, sd: 95, sp: 110 },
        weightkg: 38.0,
        abilities: { 0: 'Electric Surge' },
        baseSpecies: 'Raichu',
    },
    'Raichu-Mega-Y': {
        types: ['Electric'],
        bs: { hp: 60, at: 100, df: 55, sa: 160, sd: 80, sp: 130 },
        weightkg: 26.0,
        abilities: { 0: 'No Guard' },
        baseSpecies: 'Raichu',
    },
    'Scolipede-Mega': {
        types: ['Bug', 'Poison'],
        bs: { hp: 60, at: 140, df: 149, sa: 75, sd: 99, sp: 62 },
        weightkg: 230.5,
        abilities: { 0: 'Shell Armor' },
        baseSpecies: 'Scolipede',
    },
    'Scovillain-Mega': {
        types: ['Grass', 'Fire'],
        bs: { hp: 65, at: 138, df: 85, sa: 138, sd: 85, sp: 75 },
        weightkg: 22.0,
        abilities: { 0: 'Spicy Spray' },
        baseSpecies: 'Scovillain',
    },
    'Scrafty-Mega': {
        types: ['Dark', 'Fighting'],
        bs: { hp: 65, at: 130, df: 135, sa: 55, sd: 135, sp: 68 },
        weightkg: 31.0,
        abilities: { 0: 'Intimidate' },
        baseSpecies: 'Scrafty',
    },
    'Skarmory-Mega': {
        types: ['Steel', 'Flying'],
        bs: { hp: 65, at: 140, df: 110, sa: 40, sd: 100, sp: 110 },
        weightkg: 40.4,
        abilities: { 0: 'Keen Eye' },
        baseSpecies: 'Skarmory',
    },
    'Staraptor-Mega': {
        types: ['Fighting', 'Flying'],
        bs: { hp: 85, at: 140, df: 100, sa: 60, sd: 90, sp: 110 },
        weightkg: 50.0,
        abilities: { 0: 'Contrary' },
        baseSpecies: 'Staraptor',
    },
    'Starmie-Mega': {
        types: ['Water', 'Psychic'],
        bs: { hp: 60, at: 100, df: 105, sa: 130, sd: 105, sp: 120 },
        weightkg: 80.0,
        gender: 'N',
        abilities: { 0: 'Huge Power' },
        baseSpecies: 'Starmie',
    },
    'Tatsugiri-Curly-Mega': {
        types: ['Dragon', 'Water'],
        bs: { hp: 68, at: 65, df: 90, sa: 135, sd: 125, sp: 92 },
        weightkg: 24,
        abilities: { 0: 'Special Order' },
        baseSpecies: 'Tatsugiri',
    },
    'Tatsugiri-Droopy-Mega': {
        types: ['Dragon', 'Water'],
        bs: { hp: 68, at: 65, df: 90, sa: 135, sd: 125, sp: 92 },
        weightkg: 24,
        abilities: { 0: 'Special Order' },
        baseSpecies: 'Tatsugiri',
    },
    'Tatsugiri-Stretchy-Mega': {
        types: ['Dragon', 'Water'],
        bs: { hp: 68, at: 65, df: 90, sa: 135, sd: 125, sp: 92 },
        weightkg: 24,
        abilities: { 0: 'Special Order' },
        baseSpecies: 'Tatsugiri',
    },
    'Victreebel-Mega': {
        types: ['Grass', 'Poison'],
        bs: { hp: 80, at: 125, df: 85, sa: 135, sd: 95, sp: 70 },
        weightkg: 125.5,
        abilities: { 0: 'Innards Out' },
        baseSpecies: 'Victreebel',
    },
    'Zeraora-Mega': {
        types: ['Electric'],
        bs: { hp: 88, at: 157, df: 75, sa: 147, sd: 80, sp: 153 },
        weightkg: 44.5,
        gender: 'N',
        abilities: { 0: 'Volt Absorb' },
        baseSpecies: 'Zeraora',
    },
    'Zygarde-Mega': {
        types: ['Dragon', 'Ground'],
        bs: { hp: 216, at: 70, df: 91, sa: 216, sd: 85, sp: 100 },
        weightkg: 610,
        gender: 'N',
        abilities: { 0: 'Aura Break' },
        baseSpecies: 'Zygarde',
    },
};
const SV = (0, util_1.extend)(true, {}, SS, PLA_PATCH, SV_PATCH, ZA_PATCH);
const CHAMPIONS_LIST = [
    'Abomasnow',
    'Abomasnow-Mega',
    'Absol',
    'Absol-Mega',
    'Absol-Mega-Z',
    'Aegislash-Blade',
    'Aegislash-Both',
    'Aegislash-Shield',
    'Aerodactyl',
    'Aerodactyl-Mega',
    'Aggron',
    'Aggron-Mega',
    'Alakazam',
    'Alakazam-Mega',
    'Alcremie',
    'Altaria',
    'Altaria-Mega',
    'Ampharos',
    'Ampharos-Mega',
    'Annihilape',
    'Appletun',
    'Araquanid',
    'Arbok',
    'Arboliva',
    'Arcanine',
    'Arcanine-Hisui',
    'Archaludon',
    'Ariados',
    'Armarouge',
    'Aromatisse',
    'Audino',
    'Audino-Mega',
    'Aurorus',
    'Avalugg',
    'Avalugg-Hisui',
    'Azumarill',
    'Banette',
    'Banette-Mega',
    'Barbaracle',
    'Barbaracle-Mega',
    'Basculegion',
    'Basculegion-F',
    'Bastiodon',
    'Baxcalibur',
    'Baxcalibur-Mega',
    'Beartic',
    'Beedrill',
    'Beedrill-Mega',
    'Bellibolt',
    'Blastoise',
    'Blastoise-Mega',
    'Blaziken',
    'Blaziken-Mega',
    'Camerupt',
    'Camerupt-Mega',
    'Castform',
    'Castform-Rainy',
    'Castform-Snowy',
    'Castform-Sunny',
    'Ceruledge',
    'Chandelure',
    'Chandelure-Mega',
    'Charizard',
    'Charizard-Mega-X',
    'Charizard-Mega-Y',
    'Chesnaught',
    'Chesnaught-Mega',
    'Chimecho',
    'Chimecho-Mega',
    'Cinderace',
    'Clawitzer',
    'Clefable',
    'Clefable-Mega',
    'Cobalion',
    'Cofagrigus',
    'Conkeldurr',
    'Corviknight',
    'Crabominable',
    'Crabominable-Mega',
    'Cryogonal',
    'Decidueye',
    'Decidueye-Hisui',
    'Dedenne',
    'Delphox',
    'Delphox-Mega',
    'Diggersby',
    'Ditto',
    'Dondozo',
    'Dragalge',
    'Dragalge-Mega',
    'Dragapult',
    'Dragonite',
    'Dragonite-Mega',
    'Drampa',
    'Drampa-Mega',
    'Eelektross',
    'Eelektross-Mega',
    'Emboar',
    'Emboar-Mega',
    'Emolga',
    'Empoleon',
    'Espathra',
    'Espeon',
    'Excadrill',
    'Excadrill-Mega',
    'Falinks',
    'Falinks-Mega',
    'Farfetch\u2019d',
    'Farigiraf',
    'Feraligatr',
    'Feraligatr-Mega',
    'Flamigo',
    'Flapple',
    'Flareon',
    'Floette-Eternal',
    'Floette-Mega',
    'Florges',
    'Flygon',
    'Forretress',
    'Froslass',
    'Froslass-Mega',
    'Furfrou',
    'Gallade',
    'Gallade-Mega',
    'Garbodor',
    'Garchomp',
    'Garchomp-Mega',
    'Garchomp-Mega-Z',
    'Gardevoir',
    'Gardevoir-Mega',
    'Garganacl',
    'Gengar',
    'Gengar-Mega',
    'Gholdengo',
    'Glaceon',
    'Glalie',
    'Glalie-Mega',
    'Glimmora',
    'Glimmora-Mega',
    'Gliscor',
    'Gogoat',
    'Golisopod',
    'Golisopod-Mega',
    'Golurk',
    'Golurk-Mega',
    'Goodra',
    'Goodra-Hisui',
    'Gourgeist',
    'Gourgeist-Large',
    'Gourgeist-Small',
    'Gourgeist-Super',
    'Grafaiai',
    'Grapploct',
    'Greninja',
    'Greninja-Bond',
    'Greninja-Mega',
    'Grimmsnarl',
    'Grumpig',
    'Gyarados',
    'Gyarados-Mega',
    'Hatterene',
    'Hawlucha',
    'Hawlucha-Mega',
    'Heatran',
    'Heatran-Mega',
    'Heliolisk',
    'Heracross',
    'Heracross-Mega',
    'Hippowdon',
    'Houndoom',
    'Houndoom-Mega',
    'Houndstone',
    'Hydrapple',
    'Hydreigon',
    'Incineroar',
    'Indeedee',
    'Indeedee-F',
    'Infernape',
    'Inteleon',
    'Jolteon',
    'Kangaskhan',
    'Kangaskhan-Mega',
    'Kecleon',
    'Kingambit',
    'Kleavor',
    'Klefki',
    'Kommo-o',
    'Krookodile',
    'Latias',
    'Latias-Mega',
    'Latios',
    'Latios-Mega',
    'Leafeon',
    'Liepard',
    'Lopunny',
    'Lopunny-Mega',
    'Lucario',
    'Lucario-Mega',
    'Lucario-Mega-Z',
    'Luxray',
    'Lycanroc',
    'Lycanroc-Dusk',
    'Lycanroc-Midnight',
    'Mabosstiff',
    'Machamp',
    'Malamar',
    'Malamar-Mega',
    'Mamoswine',
    'Manectric',
    'Manectric-Mega',
    'Maushold',
    'Maushold-Four',
    'Mawile',
    'Mawile-Mega',
    'Medicham',
    'Medicham-Mega',
    'Meganium',
    'Meganium-Mega',
    'Meowscarada',
    'Meowstic',
    'Meowstic-F',
    'Meowstic-F-Mega',
    'Meowstic-M-Mega',
    'Metagross',
    'Metagross-Mega',
    'Milotic',
    'Mimikyu',
    'Mimikyu-Busted',
    'Morpeko',
    'Morpeko-Hangry',
    'Mr. Mime',
    'Mr. Rime',
    'Mudsdale',
    'Musharna',
    'Ninetales',
    'Ninetales-Alola',
    'Noivern',
    'Oranguru',
    'Orthworm',
    'Overqwil',
    'Palafin',
    'Palafin-Hero',
    'Pangoro',
    'Passimian',
    'Pawmot',
    'Pelipper',
    'Perrserker',
    'Persian',
    'Persian-Alola',
    'Pidgeot',
    'Pidgeot-Mega',
    'Pikachu',
    'Pincurchin',
    'Pinsir',
    'Pinsir-Mega',
    'Politoed',
    'Polteageist',
    'Polteageist-Antique',
    'Porygon-Z',
    'Primarina',
    'Pyroar',
    'Pyroar-Mega',
    'Quaquaval',
    'Qwilfish',
    'Raichu',
    'Raichu-Alola',
    'Raichu-Mega-X',
    'Raichu-Mega-Y',
    'Rampardos',
    'Regice',
    'Regidrago',
    'Regieleki',
    'Regigigas',
    'Regirock',
    'Registeel',
    'Reuniclus',
    'Rhyperior',
    'Rillaboom',
    'Roserade',
    'Rotom',
    'Rotom-Fan',
    'Rotom-Frost',
    'Rotom-Heat',
    'Rotom-Mow',
    'Rotom-Wash',
    'Runerigus',
    'Sableye',
    'Sableye-Mega',
    'Salamence',
    'Salamence-Mega',
    'Salazzle',
    'Samurott',
    'Samurott-Hisui',
    'Sandaconda',
    'Sceptile',
    'Sceptile-Mega',
    'Scizor',
    'Scizor-Mega',
    'Scolipede',
    'Scolipede-Mega',
    'Scovillain',
    'Scovillain-Mega',
    'Scrafty',
    'Scrafty-Mega',
    'Serperior',
    'Seviper',
    'Sharpedo',
    'Sharpedo-Mega',
    'Simipour',
    'Simisage',
    'Simisear',
    'Sinistcha',
    'Sinistcha-Masterpiece',
    'Sirfetch\u2019d',
    'Skarmory',
    'Skarmory-Mega',
    'Skeledirge',
    'Slowbro',
    'Slowbro-Galar',
    'Slowbro-Mega',
    'Slowking',
    'Slowking-Galar',
    'Slurpuff',
    'Sneasler',
    'Snorlax',
    'Spiritomb',
    'Squawkabilly',
    'Squawkabilly-Blue',
    'Squawkabilly-White',
    'Squawkabilly-Yellow',
    'Staraptor',
    'Staraptor-Mega',
    'Starmie',
    'Starmie-Mega',
    'Steelix',
    'Steelix-Mega',
    'Stunfisk',
    'Stunfisk-Galar',
    'Swalot',
    'Swampert',
    'Swampert-Mega',
    'Sylveon',
    'Talonflame',
    'Tatsugiri',
    'Tatsugiri-Curly-Mega',
    'Tatsugiri-Droopy',
    'Tatsugiri-Droopy-Mega',
    'Tatsugiri-Stretchy',
    'Tatsugiri-Stretchy-Mega',
    'Tauros',
    'Tauros-Paldea-Aqua',
    'Tauros-Paldea-Blaze',
    'Tauros-Paldea-Combat',
    'Terrakion',
    'Thievul',
    'Tinkaton',
    'Torkoal',
    'Torterra',
    'Toucannon',
    'Toxapex',
    'Toxicroak',
    'Toxtricity',
    'Toxtricity-Low-Key',
    'Trevenant',
    'Tsareena',
    'Typhlosion',
    'Typhlosion-Hisui',
    'Tyranitar',
    'Tyranitar-Mega',
    'Tyrantrum',
    'Umbreon',
    'Vanilluxe',
    'Vaporeon',
    'Venusaur',
    'Venusaur-Mega',
    'Victreebel',
    'Victreebel-Mega',
    'Vileplume',
    'Virizion',
    'Vivillon',
    'Vivillon-Fancy',
    'Vivillon-Pokeball',
    'Volcarona',
    'Watchog',
    'Weavile',
    'Whimsicott',
    'Wigglytuff',
    'Wyrdeer',
    'Zangoose',
    'Zoroark',
    'Zoroark-Hisui',
];
const CHAMPIONS_PATCH = {
    'Floette-Eternal': { otherFormes: ['Floette-Mega'] },
    'Floette-Mega': { baseSpecies: 'Floette-Eternal' },
};
const CHAMPIONS = (0, util_1.extend)(true, {}, Object.fromEntries(CHAMPIONS_LIST.map(s => [s, SV[s]])), CHAMPIONS_PATCH);
removeAttr(CHAMPIONS, 'Floette-Eternal', 'baseSpecies');
for (const species of Object.values(CHAMPIONS)) {
    if (species.otherFormes) {
        species.otherFormes = [...new Set(species.otherFormes)].filter(f => CHAMPIONS_LIST.includes(f));
        if (!species.otherFormes.length)
            delete species.otherFormes;
    }
}
exports.SPECIES = [CHAMPIONS, RBY, GSC, ADV, DPP, BW, XY, SM, SS, SV];
class Species {
    constructor(gen) {
        this.gen = gen;
    }
    get(id) {
        return SPECIES_BY_ID[this.gen][id];
    }
    *[Symbol.iterator]() {
        for (const id in SPECIES_BY_ID[this.gen]) {
            yield this.get(id);
        }
    }
}
exports.Species = Species;
class Specie {
    constructor(name, data) {
        this.kind = 'Species';
        this.id = (0, util_1.toID)(name);
        this.name = name;
        const baseStats = {};
        baseStats.hp = data.bs.hp;
        baseStats.atk = data.bs.at;
        baseStats.def = data.bs.df;
        baseStats.spa = gen === 0 || gen >= 2 ? data.bs.sa : data.bs.sl;
        baseStats.spd = gen === 0 || gen >= 2 ? data.bs.sd : data.bs.sl;
        baseStats.spe = data.bs.sp;
        this.baseStats = baseStats;
        (0, util_1.assignWithout)(this, data, Specie.EXCLUDE);
    }
}
Specie.EXCLUDE = new Set(['bs']);
const SPECIES_BY_ID = [];
let gen = 0;
for (const species of exports.SPECIES) {
    const map = {};
    for (const specie in species) {
        if (gen >= 2 && species[specie].bs.sl)
            delete species[specie].bs.sl;
        const m = new Specie(specie, species[specie]);
        map[m.id] = m;
    }
    SPECIES_BY_ID.push(map);
    gen++;
}
//# sourceMappingURL=species.js.map
};
modules["data/items"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const util_1 = require("../util");
const RBY = [];
const GSC = [
    'Berry Juice',
    'Berry',
    'Berserk Gene',
    'Bitter Berry',
    'Black Belt',
    'Black Glasses',
    'Bright Powder',
    'Burnt Berry',
    'Charcoal',
    'Dragon Fang',
    'Dragon Scale',
    'Fast Ball',
    'Fire Stone',
    'Focus Band',
    'Friend Ball',
    'Gold Berry',
    'Great Ball',
    'Hard Stone',
    'Heavy Ball',
    'Ice Berry',
    'King\'s Rock',
    'Leaf Stone',
    'Leftovers',
    'Level Ball',
    'Light Ball',
    'Love Ball',
    'Lucky Punch',
    'Lure Ball',
    'Magnet',
    'Mail',
    'Master Ball',
    'Metal Coat',
    'Metal Powder',
    'Mint Berry',
    'Miracle Berry',
    'Miracle Seed',
    'Moon Ball',
    'Moon Stone',
    'Mystery Berry',
    'Mystic Water',
    'Never-Melt Ice',
    'Pink Bow',
    'Poison Barb',
    'Poke Ball',
    'Polkadot Bow',
    'PRZ Cure Berry',
    'PSN Cure Berry',
    'Quick Claw',
    'Safari Ball',
    'Scope Lens',
    'Sharp Beak',
    'Silver Powder',
    'Soft Sand',
    'Spell Tag',
    'Sport Ball',
    'Stick',
    'Sun Stone',
    'Thick Club',
    'Thunder Stone',
    'Twisted Spoon',
    'Ultra Ball',
    'Up-Grade',
    'Water Stone',
];
const GSC_ONLY = [
    'Berry',
    'Berserk Gene',
    'Bitter Berry',
    'Burnt Berry',
    'Ice Berry',
    'Mint Berry',
    'Miracle Berry',
    'Mystery Berry',
    'PRZ Cure Berry',
    'Gold Berry',
    'Pink Bow',
    'Polkadot Bow',
    'PSN Cure Berry',
];
const ADV = GSC.filter(i => !GSC_ONLY.includes(i)).concat([
    'Aguav Berry',
    'Apicot Berry',
    'Aspear Berry',
    'Belue Berry',
    'Bluk Berry',
    'Cheri Berry',
    'Chesto Berry',
    'Choice Band',
    'Claw Fossil',
    'Cornn Berry',
    'Deep Sea Scale',
    'Deep Sea Tooth',
    'Dive Ball',
    'Dome Fossil',
    'Durin Berry',
    'Enigma Berry',
    'Figy Berry',
    'Ganlon Berry',
    'Grepa Berry',
    'Helix Fossil',
    'Hondew Berry',
    'Iapapa Berry',
    'Kelpsy Berry',
    'Lansat Berry',
    'Lax Incense',
    'Leppa Berry',
    'Liechi Berry',
    'Lum Berry',
    'Luxury Ball',
    'Macho Brace',
    'Mago Berry',
    'Magost Berry',
    'Mental Herb',
    'Nanab Berry',
    'Nest Ball',
    'Net Ball',
    'Nomel Berry',
    'Old Amber',
    'Oran Berry',
    'Pamtre Berry',
    'Pecha Berry',
    'Persim Berry',
    'Petaya Berry',
    'Pinap Berry',
    'Pomeg Berry',
    'Premier Ball',
    'Qualot Berry',
    'Rabuta Berry',
    'Rawst Berry',
    'Razz Berry',
    'Repeat Ball',
    'Root Fossil',
    'Salac Berry',
    'Sea Incense',
    'Shell Bell',
    'Silk Scarf',
    'Sitrus Berry',
    'Soul Dew',
    'Spelon Berry',
    'Starf Berry',
    'Tamato Berry',
    'Timer Ball',
    'Watmel Berry',
    'Wepear Berry',
    'White Herb',
    'Wiki Berry',
]).sort();
const DPP = ADV.concat([
    'Adamant Orb',
    'Armor Fossil',
    'Babiri Berry',
    'Big Root',
    'Black Sludge',
    'Charti Berry',
    'Cherish Ball',
    'Chilan Berry',
    'Choice Scarf',
    'Choice Specs',
    'Chople Berry',
    'Coba Berry',
    'Colbur Berry',
    'Custap Berry',
    'Damp Rock',
    'Dawn Stone',
    'Destiny Knot',
    'Draco Plate',
    'Dread Plate',
    'Dubious Disc',
    'Dusk Ball',
    'Dusk Stone',
    'Earth Plate',
    'Electirizer',
    'Expert Belt',
    'Fist Plate',
    'Flame Orb',
    'Flame Plate',
    'Focus Sash',
    'Full Incense',
    'Grip Claw',
    'Griseous Orb',
    'Haban Berry',
    'Heal Ball',
    'Heat Rock',
    'Icicle Plate',
    'Icy Rock',
    'Insect Plate',
    'Iron Ball',
    'Iron Plate',
    'Jaboca Berry',
    'Kasib Berry',
    'Kebia Berry',
    'Lagging Tail',
    'Life Orb',
    'Light Clay',
    'Lustrous Orb',
    'Magmarizer',
    'Meadow Plate',
    'Metronome',
    'Micle Berry',
    'Mind Plate',
    'Muscle Band',
    'Occa Berry',
    'Odd Incense',
    'Oval Stone',
    'Park Ball',
    'Passho Berry',
    'Payapa Berry',
    'Power Anklet',
    'Power Band',
    'Power Belt',
    'Power Bracer',
    'Power Herb',
    'Power Lens',
    'Power Weight',
    'Protector',
    'Quick Ball',
    'Quick Powder',
    'Rare Bone',
    'Razor Claw',
    'Razor Fang',
    'Reaper Cloth',
    'Rindo Berry',
    'Rock Incense',
    'Rose Incense',
    'Rowap Berry',
    'Shed Shell',
    'Shiny Stone',
    'Shuca Berry',
    'Skull Fossil',
    'Sky Plate',
    'Smooth Rock',
    'Splash Plate',
    'Spooky Plate',
    'Sticky Barb',
    'Stone Plate',
    'Tanga Berry',
    'Toxic Orb',
    'Toxic Plate',
    'Wacan Berry',
    'Wave Incense',
    'Wide Lens',
    'Wise Glasses',
    'Yache Berry',
    'Zap Plate',
    'Zoom Lens',
]).sort();
const BW = DPP.concat([
    'Absorb Bulb',
    'Air Balloon',
    'Big Nugget',
    'Binding Band',
    'Bug Gem',
    'Burn Drive',
    'Cell Battery',
    'Chill Drive',
    'Cover Fossil',
    'Dark Gem',
    'Douse Drive',
    'Dragon Gem',
    'Dream Ball',
    'Eject Button',
    'Electric Gem',
    'Eviolite',
    'Fighting Gem',
    'Fire Gem',
    'Float Stone',
    'Flying Gem',
    'Ghost Gem',
    'Grass Gem',
    'Ground Gem',
    'Ice Gem',
    'Normal Gem',
    'Plume Fossil',
    'Poison Gem',
    'Pretty Feather',
    'Prism Scale',
    'Psychic Gem',
    'Red Card',
    'Ring Target',
    'Rock Gem',
    'Rocky Helmet',
    'Shock Drive',
    'Steel Gem',
    'Water Gem',
]).sort();
const GEN_6_MEGA_STONES = {
    Abomasite: { Abomasnow: 'Abomasnow-Mega' },
    Absolite: { Absol: 'Absol-Mega' },
    Aerodactylite: { Aerodactyl: 'Aerodactyl-Mega' },
    Aggronite: { Aggron: 'Aggron-Mega' },
    Alakazite: { Alakazam: 'Alakazam-Mega' },
    Altarianite: { Altaria: 'Altaria-Mega' },
    Ampharosite: { Ampharos: 'Ampharos-Mega' },
    Audinite: { Audino: 'Audino-Mega' },
    Banettite: { Banette: 'Banette-Mega' },
    Beedrillite: { Beedrill: 'Beedrill-Mega' },
    Blastoisinite: { Blastoise: 'Blastoise-Mega' },
    Blazikenite: { Blaziken: 'Blaziken-Mega' },
    Cameruptite: { Camerupt: 'Camerupt-Mega' },
    'Charizardite X': { Charizard: 'Charizard-Mega-X' },
    'Charizardite Y': { Charizard: 'Charizard-Mega-Y' },
    Crucibellite: { Crucibelle: 'Crucibelle-Mega' },
    Diancite: { Diancie: 'Diancie-Mega' },
    Galladite: { Gallade: 'Gallade-Mega' },
    Garchompite: { Garchomp: 'Garchomp-Mega' },
    Gardevoirite: { Gardevoir: 'Gardevoir-Mega' },
    Gengarite: { Gengar: 'Gengar-Mega' },
    Glalitite: { Glalie: 'Glalie-Mega' },
    Gyaradosite: { Gyarados: 'Gyarados-Mega' },
    Heracronite: { Heracross: 'Heracross-Mega' },
    Houndoominite: { Houndoom: 'Houndoom-Mega' },
    Kangaskhanite: { Kangaskhan: 'Kangaskhan-Mega' },
    Latiasite: { Latias: 'Latias-Mega' },
    Latiosite: { Latios: 'Latios-Mega' },
    Lopunnite: { Lopunny: 'Lopunny-Mega' },
    Lucarionite: { Lucario: 'Lucario-Mega' },
    Manectite: { Manectric: 'Manectric-Mega' },
    Mawilite: { Mawile: 'Mawile-Mega' },
    Medichamite: { Medicham: 'Medicham-Mega' },
    Metagrossite: { Metagross: 'Metagross-Mega' },
    'Mewtwonite X': { Mewtwo: 'Mewtwo-Mega-X' },
    'Mewtwonite Y': { Mewtwo: 'Mewtwo-Mega-Y' },
    Pidgeotite: { Pidgeot: 'Pidgeot-Mega' },
    Pinsirite: { Pinsir: 'Pinsir-Mega' },
    Sablenite: { Sableye: 'Sableye-Mega' },
    Salamencite: { Salamence: 'Salamence-Mega' },
    Sceptilite: { Sceptile: 'Sceptile-Mega' },
    Scizorite: { Scizor: 'Scizor-Mega' },
    Sharpedonite: { Sharpedo: 'Sharpedo-Mega' },
    Slowbronite: { Slowbro: 'Slowbro-Mega' },
    Steelixite: { Steelix: 'Steelix-Mega' },
    Swampertite: { Swampert: 'Swampert-Mega' },
    Tyranitarite: { Tyranitar: 'Tyranitar-Mega' },
    Venusaurite: { Venusaur: 'Venusaur-Mega' },
};
const XY = BW.concat([
    ...Object.keys(GEN_6_MEGA_STONES),
    'Assault Vest',
    'Blue Orb',
    'Fairy Gem',
    'Jaw Fossil',
    'Kee Berry',
    'Luminous Moss',
    'Maranga Berry',
    'Pixie Plate',
    'Red Orb',
    'Roseli Berry',
    'Sachet',
    'Safety Goggles',
    'Sail Fossil',
    'Snowball',
    'Weakness Policy',
    'Whipped Dream',
].sort());
const SM = XY.filter(i => i !== 'Old Amber').concat([
    'Adrenaline Orb',
    'Aloraichium Z',
    'Beast Ball',
    'Bottle Cap',
    'Bug Memory',
    'Buginium Z',
    'Dark Memory',
    'Darkinium Z',
    'Decidium Z',
    'Dragon Memory',
    'Dragonium Z',
    'Eevium Z',
    'Electric Memory',
    'Electric Seed',
    'Electrium Z',
    'Fairium Z',
    'Fairy Memory',
    'Fighting Memory',
    'Fightinium Z',
    'Fire Memory',
    'Firium Z',
    'Flying Memory',
    'Flyinium Z',
    'Ghost Memory',
    'Ghostium Z',
    'Gold Bottle Cap',
    'Grass Memory',
    'Grassium Z',
    'Grassy Seed',
    'Ground Memory',
    'Groundium Z',
    'Ice Memory',
    'Ice Stone',
    'Icium Z',
    'Incinium Z',
    'Kommonium Z',
    'Lunalium Z',
    'Lycanium Z',
    'Marshadium Z',
    'Mewnium Z',
    'Mimikium Z',
    'Misty Seed',
    'Normalium Z',
    'Pikanium Z',
    'Pikashunium Z',
    'Poison Memory',
    'Poisonium Z',
    'Primarium Z',
    'Protective Pads',
    'Psychic Memory',
    'Psychic Seed',
    'Psychium Z',
    'Rock Memory',
    'Rockium Z',
    'Snorlium Z',
    'Solganium Z',
    'Steel Memory',
    'Steelium Z',
    'Tapunium Z',
    'Terrain Extender',
    'Ultranecrozium Z',
    'Water Memory',
    'Waterium Z',
]).sort();
const SS = SM.concat([
    'Berry Sweet',
    'Blunder Policy',
    'Chipped Pot',
    'Clover Sweet',
    'Cracked Pot',
    'Eject Pack',
    'Flower Sweet',
    'Fossilized Bird',
    'Fossilized Dino',
    'Fossilized Drake',
    'Fossilized Fish',
    'Galarica Cuff',
    'Galarica Wreath',
    'Heavy-Duty Boots',
    'Leek',
    'Love Sweet',
    'Ribbon Sweet',
    'Room Service',
    'Rusted Shield',
    'Rusted Sword',
    'Star Sweet',
    'Strawberry Sweet',
    'Sweet Apple',
    'Tart Apple',
    'Throat Spray',
    'Utility Umbrella',
    'Vile Vial',
]);
for (let i = 0; i < 100; i++) {
    SS.push(`TR${i < 10 ? `0${i}` : i}`);
}
SS.push(...GSC_ONLY, 'Old Amber');
SS.sort();
const ZA_MEGA_STONES = {
    'Absolite Z': { Absol: 'Absol-Mega-Z' },
    Barbaracite: { Barbaracle: 'Barbaracle-Mega' },
    Baxcalibrite: { Baxcalibur: 'Baxcalibur-Mega' },
    Chandelurite: { Chandelure: 'Chandelure-Mega' },
    Chesnaughtite: { Chesnaught: 'Chesnaught-Mega' },
    Chimechite: { Chimecho: 'Chimecho-Mega' },
    Clefablite: { Clefable: 'Clefable-Mega' },
    Crabominite: { Crabominable: 'Crabominable-Mega' },
    Darkranite: { Darkrai: 'Darkrai-Mega' },
    Delphoxite: { Delphox: 'Delphox-Mega' },
    Dragalgite: { Dragalge: 'Dragalge-Mega' },
    Dragoninite: { Dragonite: 'Dragonite-Mega' },
    Drampanite: { Drampa: 'Drampa-Mega' },
    Eelektrossite: { Eelektross: 'Eelektross-Mega' },
    Emboarite: { Emboar: 'Emboar-Mega' },
    Excadrite: { Excadrill: 'Excadrill-Mega' },
    Falinksite: { Falinks: 'Falinks-Mega' },
    Feraligite: { Feraligatr: 'Feraligatr-Mega' },
    Floettite: { 'Floette-Eternal': 'Floette-Mega' },
    Froslassite: { Froslass: 'Froslass-Mega' },
    'Garchompite Z': { Garchomp: 'Garchomp-Mega-Z' },
    Glimmoranite: { Glimmora: 'Glimmora-Mega' },
    Golisopite: { Golisopod: 'Golisopod-Mega' },
    Golurkite: { Golurk: 'Golurk-Mega' },
    Greninjite: { Greninja: 'Greninja-Mega' },
    Hawluchanite: { Hawlucha: 'Hawlucha-Mega' },
    Heatranite: { Heatran: 'Heatran-Mega' },
    'Lucarionite Z': { Lucario: 'Lucario-Mega-Z' },
    Magearnite: { Magearna: 'Magearna-Mega', 'Magearna-Original': 'Magearna-Original-Mega' },
    Malamarite: { Malamar: 'Malamar-Mega' },
    Meganiumite: { Meganium: 'Meganium-Mega' },
    Meowsticite: { Meowstic: 'Meowstic-M-Mega', 'Meowstic-F': 'Meowstic-F-Mega' },
    Pyroarite: { Pyroar: 'Pyroar-Mega' },
    'Raichunite X': { Raichu: 'Raichu-Mega-X' },
    'Raichunite Y': { Raichu: 'Raichu-Mega-Y' },
    Scolipite: { Scolipede: 'Scolipede-Mega' },
    Scovillainite: { Scovillain: 'Scovillain-Mega' },
    Scraftinite: { Scrafty: 'Scrafty-Mega' },
    Skarmorite: { Skarmory: 'Skarmory-Mega' },
    Staraptite: { Staraptor: 'Staraptor-Mega' },
    Starminite: { Starmie: 'Starmie-Mega' },
    Tatsugirinite: {
        Tatsugiri: 'Tatsugiri-Curly-Mega',
        'Tatsugiri-Droopy': 'Tatsugiri-Droopy-Mega',
        'Tatsugiri-Stretchy': 'Tatsugiri-Stretchy-Mega',
    },
    Victreebelite: { Victreebel: 'Victreebel-Mega' },
    Zeraorite: { Zeraora: 'Zeraora-Mega' },
    Zygardite: { 'Zygarde-Complete': 'Zygarde-Mega' },
};
const SV = SS.concat([
    ...Object.keys(ZA_MEGA_STONES),
    'Adamant Crystal',
    'Auspicious Armor',
    'Ability Shield',
    'Booster Energy',
    'Clear Amulet',
    'Cornerstone Mask',
    'Covert Cloak',
    'Fairy Feather',
    'Hearthflame Mask',
    'Loaded Dice',
    'Malicious Armor',
    'Masterpiece Teacup',
    'Metal Alloy',
    'Mirror Herb',
    'Punching Glove',
    'Lustrous Globe',
    'Griseous Core',
    'Strange Ball',
    'Syrupy Apple',
    'Unremarkable Teacup',
    'Wellspring Mask',
].sort());
const CHAMPIONS = [
    'Adrenaline Orb',
    'Air Balloon',
    'Aspear Berry',
    'Assault Vest',
    'Babiri Berry',
    'Big Root',
    'Binding Band',
    'Black Belt',
    'Black Glasses',
    'Bright Powder',
    'Charcoal',
    'Charti Berry',
    'Cheri Berry',
    'Chesto Berry',
    'Chilan Berry',
    'Choice Band',
    'Choice Scarf',
    'Choice Specs',
    'Chople Berry',
    'Coba Berry',
    'Colbur Berry',
    'Damp Rock',
    'Dragon Fang',
    'Eject Button',
    'Electric Seed',
    'Expert Belt',
    'Fairy Feather',
    'Flame Orb',
    'Focus Band',
    'Focus Sash',
    'Grassy Seed',
    'Haban Berry',
    'Hard Stone',
    'Heat Rock',
    'Icy Rock',
    'Iron Ball',
    'Kasib Berry',
    'Kebia Berry',
    'King\'s Rock',
    'Leek',
    'Leftovers',
    'Leppa Berry',
    'Life Orb',
    'Light Ball',
    'Light Clay',
    'Lum Berry',
    'Magnet',
    'Mental Herb',
    'Metal Coat',
    'Metronome',
    'Miracle Seed',
    'Mirror Herb',
    'Misty Seed',
    'Muscle Band',
    'Mystic Water',
    'Never-Melt Ice',
    'Normal Gem',
    'Occa Berry',
    'Oran Berry',
    'Passho Berry',
    'Payapa Berry',
    'Pecha Berry',
    'Persim Berry',
    'Poison Barb',
    'Psychic Seed',
    'Quick Claw',
    'Rawst Berry',
    'Red Card',
    'Rindo Berry',
    'Rocky Helmet',
    'Roseli Berry',
    'Scope Lens',
    'Sharp Beak',
    'Shed Shell',
    'Shell Bell',
    'Shuca Berry',
    'Silk Scarf',
    'Silver Powder',
    'Sitrus Berry',
    'Smooth Rock',
    'Soft Sand',
    'Spell Tag',
    'Tanga Berry',
    'Terrain Extender',
    'Toxic Orb',
    'Twisted Spoon',
    'Wacan Berry',
    'Weakness Policy',
    'White Herb',
    'Wide Lens',
    'Wise Glasses',
    'Yache Berry',
    'Zoom Lens',
    'Abomasite',
    'Absolite',
    'Absolite Z',
    'Aerodactylite',
    'Aggronite',
    'Alakazite',
    'Altarianite',
    'Ampharosite',
    'Audinite',
    'Banettite',
    'Barbaracite',
    'Baxcalibrite',
    'Beedrillite',
    'Blastoisinite',
    'Blazikenite',
    'Cameruptite',
    'Chandelurite',
    'Charizardite X',
    'Charizardite Y',
    'Chesnaughtite',
    'Chimechite',
    'Clefablite',
    'Crabominite',
    'Delphoxite',
    'Dragalgite',
    'Dragoninite',
    'Drampanite',
    'Eelektrossite',
    'Emboarite',
    'Excadrite',
    'Falinksite',
    'Feraligite',
    'Floettite',
    'Froslassite',
    'Galladite',
    'Garchompite',
    'Garchompite Z',
    'Gardevoirite',
    'Gengarite',
    'Glalitite',
    'Glimmoranite',
    'Golisopite',
    'Golurkite',
    'Greninjite',
    'Gyaradosite',
    'Hawluchanite',
    'Heatranite',
    'Heracronite',
    'Houndoominite',
    'Kangaskhanite',
    'Latiasite',
    'Latiosite',
    'Lopunnite',
    'Lucarionite',
    'Lucarionite Z',
    'Malamarite',
    'Manectite',
    'Mawilite',
    'Medichamite',
    'Meganiumite',
    'Meowsticite',
    'Metagrossite',
    'Pidgeotite',
    'Pinsirite',
    'Pyroarite',
    'Raichunite X',
    'Raichunite Y',
    'Sablenite',
    'Salamencite',
    'Sceptilite',
    'Scizorite',
    'Scolipite',
    'Scovillainite',
    'Scraftinite',
    'Sharpedonite',
    'Skarmorite',
    'Slowbronite',
    'Staraptite',
    'Starminite',
    'Steelixite',
    'Swampertite',
    'Tatsugirinite',
    'Tyranitarite',
    'Venusaurite',
    'Victreebelite',
].sort();
const BERRIES = {
    'Aguav Berry': { t: 'Dragon', p: 80 },
    'Apicot Berry': { t: 'Ground', p: 100 },
    'Aspear Berry': { t: 'Ice', p: 80 },
    'Babiri Berry': { t: 'Steel', p: 80 },
    'Belue Berry': { t: 'Electric', p: 100 },
    Berry: { t: 'Poison', p: 80 },
    'Bitter Berry': { t: 'Ground', p: 80 },
    'Bluk Berry': { t: 'Fire', p: 90 },
    'Burnt Berry': { t: 'Ice', p: 80 },
    'Charti Berry': { t: 'Rock', p: 80 },
    'Cheri Berry': { t: 'Fire', p: 80 },
    'Chesto Berry': { t: 'Water', p: 80 },
    'Chilan Berry': { t: 'Normal', p: 80 },
    'Chople Berry': { t: 'Fighting', p: 80 },
    'Coba Berry': { t: 'Flying', p: 80 },
    'Colbur Berry': { t: 'Dark', p: 80 },
    'Cornn Berry': { t: 'Bug', p: 90 },
    'Custap Berry': { t: 'Ghost', p: 100 },
    'Durin Berry': { t: 'Water', p: 100 },
    'Enigma Berry': { t: 'Bug', p: 100 },
    'Figy Berry': { t: 'Bug', p: 80 },
    'Ganlon Berry': { t: 'Ice', p: 100 },
    'Gold Berry': { t: 'Psychic', p: 80 },
    'Grepa Berry': { t: 'Flying', p: 90 },
    'Haban Berry': { t: 'Dragon', p: 80 },
    'Hondew Berry': { t: 'Ground', p: 90 },
    'Iapapa Berry': { t: 'Dark', p: 80 },
    'Ice Berry': { t: 'Grass', p: 80 },
    'Jaboca Berry': { t: 'Dragon', p: 100 },
    'Kasib Berry': { t: 'Ghost', p: 80 },
    'Kebia Berry': { t: 'Poison', p: 80 },
    'Kee Berry': { t: 'Fairy', p: 100 },
    'Kelpsy Berry': { t: 'Fighting', p: 90 },
    'Lansat Berry': { t: 'Flying', p: 100 },
    'Leppa Berry': { t: 'Fighting', p: 80 },
    'Liechi Berry': { t: 'Grass', p: 100 },
    'Lum Berry': { t: 'Flying', p: 80 },
    'Mago Berry': { t: 'Ghost', p: 80 },
    'Magost Berry': { t: 'Rock', p: 90 },
    'Maranga Berry': { t: 'Dark', p: 100 },
    'Micle Berry': { t: 'Rock', p: 100 },
    'Mint Berry': { t: 'Water', p: 80 },
    'Miracle Berry': { t: 'Flying', p: 80 },
    'Mystery Berry': { t: 'Fighting', p: 80 },
    'Nanab Berry': { t: 'Water', p: 90 },
    'Nomel Berry': { t: 'Dragon', p: 90 },
    'Occa Berry': { t: 'Fire', p: 80 },
    'Oran Berry': { t: 'Poison', p: 80 },
    'Pamtre Berry': { t: 'Steel', p: 90 },
    'Passho Berry': { t: 'Water', p: 80 },
    'Payapa Berry': { t: 'Psychic', p: 80 },
    'Pecha Berry': { t: 'Electric', p: 80 },
    'Persim Berry': { t: 'Ground', p: 80 },
    'Petaya Berry': { t: 'Poison', p: 100 },
    'Pinap Berry': { t: 'Grass', p: 90 },
    'Pomeg Berry': { t: 'Ice', p: 90 },
    'PRZ Cure Berry': { t: 'Fire', p: 80 },
    'PSN Cure Berry': { t: 'Electric', p: 80 },
    'Qualot Berry': { t: 'Poison', p: 90 },
    'Rabuta Berry': { t: 'Ghost', p: 90 },
    'Rawst Berry': { t: 'Grass', p: 80 },
    'Razz Berry': { t: 'Steel', p: 80 },
    'Rindo Berry': { t: 'Grass', p: 80 },
    'Roseli Berry': { t: 'Fairy', p: 80 },
    'Rowap Berry': { t: 'Dark', p: 100 },
    'Salac Berry': { t: 'Fighting', p: 100 },
    'Shuca Berry': { t: 'Ground', p: 80 },
    'Sitrus Berry': { t: 'Psychic', p: 80 },
    'Spelon Berry': { t: 'Dark', p: 90 },
    'Starf Berry': { t: 'Psychic', p: 100 },
    'Tamato Berry': { t: 'Psychic', p: 90 },
    'Tanga Berry': { t: 'Bug', p: 80 },
    'Wacan Berry': { t: 'Electric', p: 80 },
    'Watmel Berry': { t: 'Fire', p: 100 },
    'Wepear Berry': { t: 'Electric', p: 90 },
    'Wiki Berry': { t: 'Rock', p: 80 },
    'Yache Berry': { t: 'Ice', p: 80 },
};
exports.MEGA_STONES = Object.assign({}, GEN_6_MEGA_STONES, ZA_MEGA_STONES);
exports.ITEMS = [CHAMPIONS, RBY, GSC, ADV, DPP, BW, XY, SM, SS, SV];
class Items {
    constructor(gen) {
        this.gen = gen;
    }
    get(id) {
        return ITEMS_BY_ID[this.gen][id];
    }
    *[Symbol.iterator]() {
        for (const id in ITEMS_BY_ID[this.gen]) {
            yield this.get(id);
        }
    }
}
exports.Items = Items;
class Item {
    constructor(name, gen) {
        this.kind = 'Item';
        this.id = (0, util_1.toID)(name);
        this.name = name;
        this.megaStone = exports.MEGA_STONES[name];
        const berry = BERRIES[name];
        if (berry) {
            this.isBerry = true;
            this.naturalGift = {
                basePower: gen < 6 ? berry.p - 20 : berry.p,
                type: berry.t,
            };
        }
    }
}
const ITEMS_BY_ID = [];
let gen = 0;
for (const items of exports.ITEMS) {
    const map = {};
    for (const item of items) {
        const i = new Item(item, gen);
        map[i.id] = i;
    }
    ITEMS_BY_ID.push(map);
    gen++;
}
//# sourceMappingURL=items.js.map
};
modules["data/abilities"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });

const util_1 = require("../util");
const RBY = [];
const GSC = [];
const ADV = [
    'Air Lock',
    'Arena Trap',
    'Battle Armor',
    'Blaze',
    'Chlorophyll',
    'Clear Body',
    'Cloud Nine',
    'Color Change',
    'Compound Eyes',
    'Cute Charm',
    'Drizzle',
    'Damp',
    'Drought',
    'Early Bird',
    'Effect Spore',
    'Flame Body',
    'Flash Fire',
    'Forecast',
    'Guts',
    'Huge Power',
    'Hustle',
    'Hyper Cutter',
    'Illuminate',
    'Immunity',
    'Inner Focus',
    'Insomnia',
    'Intimidate',
    'Keen Eye',
    'Levitate',
    'Lightning Rod',
    'Limber',
    'Liquid Ooze',
    'Magma Armor',
    'Magnet Pull',
    'Marvel Scale',
    'Minus',
    'Natural Cure',
    'Oblivious',
    'Overgrow',
    'Own Tempo',
    'Pickup',
    'Plus',
    'Poison Point',
    'Pressure',
    'Pure Power',
    'Rain Dish',
    'Rock Head',
    'Rough Skin',
    'Run Away',
    'Sand Stream',
    'Sand Veil',
    'Serene Grace',
    'Shadow Tag',
    'Shed Skin',
    'Shell Armor',
    'Shield Dust',
    'Soundproof',
    'Speed Boost',
    'Static',
    'Stench',
    'Sticky Hold',
    'Sturdy',
    'Suction Cups',
    'Swarm',
    'Swift Swim',
    'Synchronize',
    'Thick Fat',
    'Torrent',
    'Trace',
    'Truant',
    'Vital Spirit',
    'Volt Absorb',
    'Water Absorb',
    'Water Veil',
    'White Smoke',
    'Wonder Guard',
];
const DPP = ADV.concat([
    'Adaptability',
    'Aftermath',
    'Anger Point',
    'Anticipation',
    'Bad Dreams',
    'Download',
    'Dry Skin',
    'Filter',
    'Flower Gift',
    'Forewarn',
    'Frisk',
    'Gluttony',
    'Heatproof',
    'Honey Gather',
    'Hydration',
    'Ice Body',
    'Iron Fist',
    'Klutz',
    'Leaf Guard',
    'Magic Guard',
    'Mold Breaker',
    'Motor Drive',
    'Mountaineer',
    'Multitype',
    'No Guard',
    'Normalize',
    'Persistent',
    'Poison Heal',
    'Quick Feet',
    'Rebound',
    'Reckless',
    'Rivalry',
    'Scrappy',
    'Simple',
    'Skill Link',
    'Slow Start',
    'Sniper',
    'Snow Cloak',
    'Snow Warning',
    'Solar Power',
    'Solid Rock',
    'Stall',
    'Steadfast',
    'Storm Drain',
    'Super Luck',
    'Tangled Feet',
    'Technician',
    'Tinted Lens',
    'Unaware',
    'Unburden',
]);
const BW = DPP.concat([
    'Analytic',
    'Big Pecks',
    'Contrary',
    'Cursed Body',
    'Defeatist',
    'Defiant',
    'Flare Boost',
    'Friend Guard',
    'Harvest',
    'Healer',
    'Heavy Metal',
    'Illusion',
    'Imposter',
    'Infiltrator',
    'Iron Barbs',
    'Light Metal',
    'Justified',
    'Magic Bounce',
    'Moody',
    'Moxie',
    'Multiscale',
    'Mummy',
    'Overcoat',
    'Pickpocket',
    'Poison Touch',
    'Prankster',
    'Rattled',
    'Regenerator',
    'Sand Force',
    'Sand Rush',
    'Sap Sipper',
    'Sheer Force',
    'Telepathy',
    'Teravolt',
    'Toxic Boost',
    'Turboblaze',
    'Unnerve',
    'Victory Star',
    'Weak Armor',
    'Wonder Skin',
    'Zen Mode',
]);
const XY = BW.concat([
    'Aerilate',
    'Aura Break',
    'Aroma Veil',
    'Bulletproof',
    'Cheek Pouch',
    'Competitive',
    'Dark Aura',
    'Delta Stream',
    'Desolate Land',
    'Fairy Aura',
    'Flower Veil',
    'Fur Coat',
    'Gale Wings',
    'Gooey',
    'Grass Pelt',
    'Magician',
    'Mega Launcher',
    'Parental Bond',
    'Pixilate',
    'Primordial Sea',
    'Protean',
    'Refrigerate',
    'Stance Change',
    'Strong Jaw',
    'Sweet Veil',
    'Symbiosis',
    'Tough Claws',
]);
const SM = XY.concat([
    'Battery',
    'Battle Bond',
    'Beast Boost',
    'Berserk',
    'Comatose',
    'Corrosion',
    'Dancer',
    'Dazzling',
    'Disguise',
    'Electric Surge',
    'Emergency Exit',
    'Fluffy',
    'Full Metal Body',
    'Galvanize',
    'Grassy Surge',
    'Innards Out',
    'Liquid Voice',
    'Long Reach',
    'Merciless',
    'Misty Surge',
    'Neuroforce',
    'Power Construct',
    'Power of Alchemy',
    'Prism Armor',
    'Psychic Surge',
    'Queenly Majesty',
    'RKS System',
    'Receiver',
    'Schooling',
    'Shadow Shield',
    'Shields Down',
    'Slush Rush',
    'Stamina',
    'Stakeout',
    'Steelworker',
    'Soul-Heart',
    'Surge Surfer',
    'Tangling Hair',
    'Triage',
    'Water Bubble',
    'Water Compaction',
    'Wimp Out',
]);
const SS = SM.concat([
    'As One (Glastrier)',
    'As One (Spectrier)',
    'Ball Fetch',
    'Chilling Neigh',
    'Cotton Down',
    'Curious Medicine',
    'Dauntless Shield',
    'Dragon\'s Maw',
    'Gorilla Tactics',
    'Grim Neigh',
    'Gulp Missile',
    'Hunger Switch',
    'Ice Face',
    'Ice Scales',
    'Intrepid Sword',
    'Libero',
    'Mimicry',
    'Mirror Armor',
    'Neutralizing Gas',
    'Pastel Veil',
    'Perish Body',
    'Power Spot',
    'Propeller Tail',
    'Punk Rock',
    'Quick Draw',
    'Ripen',
    'Sand Spit',
    'Screen Cleaner',
    'Stalwart',
    'Steam Engine',
    'Steely Spirit',
    'Transistor',
    'Unseen Fist',
    'Wandering Spirit',
]);
const SV = SS.concat([
    'Anger Shell',
    'Armor Tail',
    'Beads of Ruin',
    'Commander',
    'Costar',
    'Cud Chew',
    'Earth Eater',
    'Electromorphosis',
    'Embody Aspect (Cornerstone)',
    'Embody Aspect (Hearthflame)',
    'Embody Aspect (Teal)',
    'Embody Aspect (Wellspring)',
    'Good as Gold',
    'Guard Dog',
    'Hadron Engine',
    'Hospitality',
    'Lingering Aroma',
    'Mind\'s Eye',
    'Mycelium Might',
    'Opportunist',
    'Orichalcum Pulse',
    'Poison Puppeteer',
    'Protosynthesis',
    'Purifying Salt',
    'Quark Drive',
    'Rocky Payload',
    'Seed Sower',
    'Sharpness',
    'Supersweet Syrup',
    'Supreme Overlord',
    'Sword of Ruin',
    'Tablets of Ruin',
    'Tera Shell',
    'Tera Shift',
    'Teraform Zero',
    'Thermal Exchange',
    'Toxic Chain',
    'Toxic Debris',
    'Vessel of Ruin',
    'Well-Baked Body',
    'Wind Power',
    'Wind Rider',
    'Zero to Hero',
    'Aura Guard',
    'Dragonize',
    'Eelevate',
    'Fire Mane',
    'Mega Sol',
    'Piercing Drill',
    'Special Order',
    'Spicy Spray',
]);
const CHAMPIONS = SV.filter(a => ![
    'Air Lock',
    'Anger Shell',
    'Arena Trap',
    'As One (Glastrier)',
    'As One (Spectrier)',
    'Aura Break',
    'Bad Dreams',
    'Ball Fetch',
    'Battery',
    'Beads of Ruin',
    'Beast Boost',
    'Chilling Neigh',
    'Comatose',
    'Cotton Down',
    'Dancer',
    'Dark Aura',
    'Dauntless Shield',
    'Dazzling',
    'Defeatist',
    'Delta Stream',
    'Desolate Land',
    'Embody Aspect (Cornerstone)',
    'Embody Aspect (Hearthflame)',
    'Embody Aspect (Teal)',
    'Embody Aspect (Wellspring)',
    'Flare Boost',
    'Flower Gift',
    'Full Metal Body',
    'Galvanize',
    'Gorilla Tactics',
    'Grim Neigh',
    'Gulp Missile',
    'Hadron Engine',
    'Honey Gather',
    'Ice Face',
    'Ice Scales',
    'Intrepid Sword',
    'Iron Barbs',
    'Lingering Aroma',
    'Magnet Pull',
    'Mind\'s Eye',
    'Misty Surge',
    'Multitype',
    'Mycelium Might',
    'Neuroforce',
    'Neutralizing Gas',
    'Normalize',
    'Orichalcum Pulse',
    'Pastel Veil',
    'Perish Body',
    'Poison Puppeteer',
    'Power Construct',
    'Power Spot',
    'Power of Alchemy',
    'Primordial Sea',
    'Prism Armor',
    'Propeller Tail',
    'Protosynthesis',
    'Quark Drive',
    'RKS System',
    'Rocky Payload',
    'Schooling',
    'Serene Grace',
    'Shadow Shield',
    'Shields Down',
    'Simple',
    'Soul-Heart',
    'Steam Engine',
    'Steelworker',
    'Sword of Ruin',
    'Tablets of Ruin',
    'Tangling Hair',
    'Tera Shell',
    'Tera Shift',
    'Teraform Zero',
    'Teravolt',
    'Tinted Lens',
    'Toxic Chain',
    'Triage',
    'Truant',
    'Turboblaze',
    'Vessel of Ruin',
    'Victory Star',
    'Well-Baked Body',
    'Wimp Out',
    'Wind Power',
    'Wind Rider',
    'Wonder Guard',
    'Wonder Skin',
    'Zen Mode',
].includes(a));
exports.ABILITIES = [CHAMPIONS, RBY, GSC, ADV, DPP, BW, XY, SM, SS, SV];
class Abilities {
    constructor(gen) {
        this.gen = gen;
    }
    get(id) {
        return ABILITIES_BY_ID[this.gen][id];
    }
    *[Symbol.iterator]() {
        for (const id in ABILITIES_BY_ID[this.gen]) {
            yield this.get(id);
        }
    }
}
exports.Abilities = Abilities;
class Ability {
    constructor(name) {
        this.kind = 'Ability';
        this.id = (0, util_1.toID)(name);
        this.name = name;
    }
}
const ABILITIES_BY_ID = [];
for (const abilities of exports.ABILITIES) {
    const map = {};
    for (const ability of abilities) {
        const a = new Ability(ability);
        map[a.id] = a;
    }
    ABILITIES_BY_ID.push(map);
}
//# sourceMappingURL=abilities.js.map
};
modules["mechanics/gen56"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateBWXY = calculateBWXY;
exports.calculateBasePowerBWXY = calculateBasePowerBWXY;
exports.calculateBPModsBWXY = calculateBPModsBWXY;
exports.calculateAttackBWXY = calculateAttackBWXY;
exports.calculateAtModsBWXY = calculateAtModsBWXY;
exports.calculateDefenseBWXY = calculateDefenseBWXY;
exports.calculateDfModsBWXY = calculateDfModsBWXY;
const util_1 = require("../util");
const items_1 = require("../items");
const result_1 = require("../result");
const util_2 = require("./util");
function calculateBWXY(gen, attacker, defender, move, field) {
    var _a;
    (0, util_2.checkAirLock)(attacker, field);
    (0, util_2.checkAirLock)(defender, field);
    (0, util_2.checkForecast)(attacker, field.weather);
    (0, util_2.checkForecast)(defender, field.weather);
    (0, util_2.checkItem)(attacker, field.isMagicRoom);
    (0, util_2.checkItem)(defender, field.isMagicRoom);
    (0, util_2.checkRawStatChanges)(attacker, field.attackerSide.isPowerTrick, field.isWonderRoom);
    (0, util_2.checkRawStatChanges)(defender, field.defenderSide.isPowerTrick, field.isWonderRoom);
    (0, util_2.checkSeedBoost)(attacker, field);
    (0, util_2.checkSeedBoost)(defender, field);
    (0, util_2.computeFinalStats)(gen, attacker, defender, field, 'def', 'spd', 'spe');
    (0, util_2.checkIntimidate)(gen, attacker, defender);
    (0, util_2.checkIntimidate)(gen, defender, attacker);
    (0, util_2.checkDownload)(attacker, defender, field.isWonderRoom);
    (0, util_2.checkDownload)(defender, attacker, field.isWonderRoom);
    (0, util_2.computeFinalStats)(gen, attacker, defender, field, 'atk', 'spa');
    (0, util_2.checkInfiltrator)(attacker, field.defenderSide);
    (0, util_2.checkInfiltrator)(defender, field.attackerSide);
    const desc = {
        attackerName: attacker.name,
        moveName: move.name,
        defenderName: defender.name,
        isWonderRoom: field.isWonderRoom,
    };
    const result = new result_1.Result(gen, attacker, defender, move, field, 0, desc);
    if (move.category === 'Status' && !move.named('Nature Power')) {
        return result;
    }
    if (field.defenderSide.isProtected && !move.breaksProtect) {
        desc.isProtected = true;
        return result;
    }
    if (move.name === 'Pain Split') {
        const average = Math.floor((attacker.curHP() + defender.curHP()) / 2);
        const damage = Math.max(0, defender.curHP() - average);
        result.damage = damage;
        return result;
    }
    const defenderAbilityIgnored = defender.hasAbility('Aroma Veil', 'Aura Break', 'Battle Armor', 'Big Pecks', 'Bulletproof', 'Clear Body', 'Contrary', 'Damp', 'Dark Aura', 'Dry Skin', 'Fairy Aura', 'Filter', 'Flash Fire', 'Flower Gift', 'Flower Veil', 'Friend Guard', 'Fur Coat', 'Grass Pelt', 'Heatproof', 'Heavy Metal', 'Hyper Cutter', 'Immunity', 'Inner Focus', 'Insomnia', 'Keen Eye', 'Leaf Guard', 'Levitate', 'Light Metal', 'Lightning Rod', 'Limber', 'Magic Bounce', 'Magma Armor', 'Marvel Scale', 'Motor Drive', 'Multiscale', 'Oblivious', 'Overcoat', 'Own Tempo', 'Sand Veil', 'Sap Sipper', 'Shell Armor', 'Shield Dust', 'Simple', 'Snow Cloak', 'Solid Rock', 'Soundproof', 'Sticky Hold', 'Storm Drain', 'Sturdy', 'Suction Cups', 'Sweet Veil', 'Tangled Feet', 'Telepathy', 'Thick Fat', 'Unaware', 'Vital Spirit', 'Volt Absorb', 'Water Absorb', 'Water Veil', 'White Smoke', 'Wonder Guard', 'Wonder Skin');
    if (attacker.hasAbility('Mold Breaker', 'Teravolt', 'Turboblaze') && defenderAbilityIgnored) {
        defender.ability = '';
        desc.attackerAbility = attacker.ability;
    }
    const isCritical = move.isCrit && !defender.hasAbility('Battle Armor', 'Shell Armor') && move.timesUsed === 1;
    if (move.named('Weather Ball')) {
        move.type =
            field.hasWeather('Sun', 'Harsh Sunshine') ? 'Fire'
                : field.hasWeather('Rain', 'Heavy Rain') ? 'Water'
                    : field.hasWeather('Sand') ? 'Rock'
                        : field.hasWeather('Hail') ? 'Ice'
                            : 'Normal';
        desc.weather = field.weather;
        desc.moveType = move.type;
    }
    else if (move.named('Judgment') && attacker.item && attacker.item.includes('Plate')) {
        move.type = (0, items_1.getItemBoostType)(attacker.item);
    }
    else if (move.named('Techno Blast') && attacker.item && attacker.item.includes('Drive')) {
        move.type = (0, items_1.getTechnoBlast)(attacker.item);
    }
    else if (move.named('Natural Gift') && ((_a = attacker.item) === null || _a === void 0 ? void 0 : _a.endsWith('Berry'))) {
        const gift = (0, items_1.getNaturalGift)(gen, attacker.item);
        move.type = gift.t;
        move.bp = gift.p;
        desc.attackerItem = attacker.item;
        desc.moveBP = move.bp;
        desc.moveType = move.type;
    }
    else if (move.named('Nature Power')) {
        if (gen.num === 5) {
            move.type = 'Ground';
        }
        else {
            move.type =
                field.hasTerrain('Electric') ? 'Electric'
                    : field.hasTerrain('Grassy') ? 'Grass'
                        : field.hasTerrain('Misty') ? 'Fairy'
                            : 'Normal';
        }
    }
    else if (move.named('Brick Break')) {
        field.defenderSide.isReflect = false;
        field.defenderSide.isLightScreen = false;
    }
    let hasAteAbilityTypeChange = false;
    let isAerilate = false;
    let isPixilate = false;
    let isRefrigerate = false;
    let isNormalize = false;
    const noTypeChange = move.named('Judgment', 'Nature Power', 'Techo Blast', 'Natural Gift', 'Weather Ball', 'Struggle');
    if (!move.isZ && !noTypeChange) {
        const normal = move.hasType('Normal');
        if ((isAerilate = attacker.hasAbility('Aerilate') && normal)) {
            move.type = 'Flying';
        }
        else if ((isPixilate = attacker.hasAbility('Pixilate') && normal)) {
            move.type = 'Fairy';
        }
        else if ((isRefrigerate = attacker.hasAbility('Refrigerate') && normal)) {
            move.type = 'Ice';
        }
        else if ((isNormalize = attacker.hasAbility('Normalize'))) {
            move.type = 'Normal';
        }
        if (isPixilate || isRefrigerate || isAerilate || isNormalize) {
            desc.attackerAbility = attacker.ability;
        }
        if (isPixilate || isRefrigerate || isAerilate) {
            hasAteAbilityTypeChange = true;
        }
    }
    if (attacker.hasAbility('Gale Wings') && move.hasType('Flying')) {
        move.priority = 1;
        desc.attackerAbility = attacker.ability;
    }
    const isGhostRevealed = attacker.hasAbility('Scrappy') || field.defenderSide.isForesight;
    const isRingTarget = defender.hasItem('Ring Target') && !defender.hasAbility('Klutz');
    const type1Effectiveness = (0, util_2.getMoveEffectiveness)(gen, move, defender.types[0], isGhostRevealed, field.isGravity, isRingTarget);
    const type2Effectiveness = defender.types[1]
        ? (0, util_2.getMoveEffectiveness)(gen, move, defender.types[1], isGhostRevealed, field.isGravity, isRingTarget)
        : 1;
    let typeEffectiveness = type1Effectiveness * type2Effectiveness;
    if (typeEffectiveness === 0 && move.named('Thousand Arrows')) {
        typeEffectiveness = 1;
    }
    else if (typeEffectiveness === 0 && move.hasType('Ground') &&
        defender.hasItem('Iron Ball') && !defender.hasAbility('Klutz')) {
        typeEffectiveness = 1;
    }
    if (typeEffectiveness === 0) {
        return result;
    }
    if ((move.named('Sky Drop') &&
        (defender.hasType('Flying') || defender.weightkg >= 200 || field.isGravity)) ||
        (move.named('Synchronoise') && !defender.hasType(attacker.types[0]) &&
            (!attacker.types[1] || !defender.hasType(attacker.types[1]))) ||
        (move.named('Dream Eater') && !defender.hasStatus('slp'))) {
        return result;
    }
    if ((field.hasWeather('Harsh Sunshine') && move.hasType('Water')) ||
        (field.hasWeather('Heavy Rain') && move.hasType('Fire'))) {
        desc.weather = field.weather;
        return result;
    }
    if (field.hasWeather('Strong Winds') && defender.hasType('Flying') &&
        gen.types.get((0, util_1.toID)(move.type)).effectiveness['Flying'] > 1) {
        typeEffectiveness /= 2;
        desc.weather = field.weather;
    }
    if ((defender.hasAbility('Wonder Guard') && typeEffectiveness <= 1) ||
        (move.hasType('Grass') && defender.hasAbility('Sap Sipper')) ||
        (move.hasType('Fire') && defender.hasAbility('Flash Fire')) ||
        (move.hasType('Water') && defender.hasAbility('Dry Skin', 'Storm Drain', 'Water Absorb')) ||
        (move.hasType('Electric') &&
            defender.hasAbility('Lightning Rod', 'Motor Drive', 'Volt Absorb')) ||
        (move.hasType('Ground') &&
            !field.isGravity && !move.named('Thousand Arrows') &&
            !defender.hasItem('Iron Ball') && defender.hasAbility('Levitate')) ||
        (move.flags.bullet && defender.hasAbility('Bulletproof')) ||
        (move.flags.sound && defender.hasAbility('Soundproof'))) {
        desc.defenderAbility = defender.ability;
        return result;
    }
    if (move.hasType('Ground') && !move.named('Thousand Arrows') &&
        !field.isGravity && defender.hasItem('Air Balloon')) {
        desc.defenderItem = defender.item;
        return result;
    }
    if (move.priority > 0 && field.hasTerrain('Psychic') && (0, util_2.isGrounded)(defender, field)) {
        desc.terrain = field.terrain;
        return result;
    }
    desc.HPEVs = (0, util_2.getStatDescriptionText)(gen, defender, 'hp');
    const fixedDamage = (0, util_2.handleFixedDamageMoves)(attacker, move);
    if (fixedDamage) {
        if (attacker.hasAbility('Parental Bond')) {
            result.damage = [fixedDamage, fixedDamage];
            desc.attackerAbility = attacker.ability;
        }
        else {
            result.damage = fixedDamage;
        }
        return result;
    }
    if (move.named('Final Gambit')) {
        result.damage = attacker.curHP();
        return result;
    }
    if (move.hits > 1) {
        desc.hits = move.hits;
    }
    const basePower = calculateBasePowerBWXY(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc);
    if (basePower === 0) {
        return result;
    }
    const attack = calculateAttackBWXY(gen, attacker, defender, move, field, desc, isCritical);
    const attackStat = move.category === 'Special' ? 'spa' : 'atk';
    const defense = calculateDefenseBWXY(gen, attacker, defender, move, field, desc, isCritical);
    const baseDamage = calculateBaseDamageBWXY(gen, attacker, basePower, attack, defense, move, field, desc, isCritical);
    let stabMod = (0, util_2.getStabMod)(attacker, move, desc);
    const applyBurn = attacker.hasStatus('brn') &&
        move.category === 'Physical' &&
        !attacker.hasAbility('Guts') &&
        !(move.named('Facade') && gen.num === 6);
    desc.isBurned = applyBurn;
    const finalMods = calculateFinalModsBWXY(gen, attacker, defender, move, field, desc, isCritical, typeEffectiveness);
    const finalMod = (0, util_2.chainMods)(finalMods, 41, 131072);
    const isSpread = field.gameType !== 'Singles' &&
        ['allAdjacent', 'allAdjacentFoes'].includes(move.target);
    let childDamage;
    if (attacker.hasAbility('Parental Bond') && move.hits === 1 && !isSpread) {
        const child = attacker.clone();
        child.ability = 'Parental Bond (Child)';
        (0, util_2.checkMultihitBoost)(gen, child, defender, move, field, desc);
        childDamage = calculateBWXY(gen, child, defender, move, field).damage;
        desc.attackerAbility = attacker.ability;
    }
    const damage = [];
    for (let i = 0; i < 16; i++) {
        damage[i] =
            (0, util_2.getFinalDamage)(baseDamage, i, typeEffectiveness, applyBurn, stabMod, finalMod);
    }
    result.damage = childDamage ? [damage, childDamage] : damage;
    desc.attackBoost =
        move.named('Foul Play') ? defender.boosts[attackStat] : attacker.boosts[attackStat];
    if (move.timesUsed > 1 || move.hits > 1) {
        const damageMatrix = [damage];
        const origDefBoost = desc.defenseBoost;
        const origAtkBoost = desc.attackBoost;
        let numAttacks = 1;
        if (move.timesUsed > 1) {
            desc.moveTurns = `over ${move.timesUsed} turns`;
            numAttacks = move.timesUsed;
        }
        else {
            numAttacks = move.hits;
        }
        let usedItems = [false, false];
        for (let times = 1; times < numAttacks; times++) {
            usedItems = (0, util_2.checkMultihitBoost)(gen, attacker, defender, move, field, desc, usedItems[0], usedItems[1]);
            const newAtk = calculateAttackBWXY(gen, attacker, defender, move, field, desc, isCritical);
            const newDef = calculateDefenseBWXY(gen, attacker, defender, move, field, desc, isCritical);
            hasAteAbilityTypeChange = hasAteAbilityTypeChange &&
                attacker.hasAbility('Aerilate', 'Galvanize', 'Pixilate', 'Refrigerate');
            if (move.timesUsed > 1) {
                stabMod = (0, util_2.getStabMod)(attacker, move, desc);
            }
            const newBasePower = calculateBasePowerBWXY(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc, times + 1);
            const newBaseDamage = (0, util_2.getBaseDamage)(attacker.level, newBasePower, newAtk, newDef);
            const newFinalMods = calculateFinalModsBWXY(gen, attacker, defender, move, field, desc, isCritical, typeEffectiveness, times);
            const newFinalMod = (0, util_2.chainMods)(newFinalMods, 41, 131072);
            const damageArray = [];
            for (let i = 0; i < 16; i++) {
                const newFinalDamage = (0, util_2.getFinalDamage)(newBaseDamage, i, typeEffectiveness, applyBurn, stabMod, newFinalMod);
                damageArray[i] = newFinalDamage;
            }
            damageMatrix[times] = damageArray;
        }
        result.damage = damageMatrix;
        desc.defenseBoost = origDefBoost;
        desc.attackBoost = origAtkBoost;
    }
    return result;
}
function calculateBasePowerBWXY(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc, hit = 1) {
    let basePower;
    const turnOrder = attacker.stats.spe > defender.stats.spe ? 'first' : 'last';
    switch (move.name) {
        case 'Payback':
            basePower = move.bp * (turnOrder === 'last' ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Pursuit':
            const switching = field.defenderSide.isSwitching === 'out';
            basePower = move.bp * (switching ? 2 : 1);
            if (switching)
                desc.isSwitching = 'out';
            desc.moveBP = basePower;
            break;
        case 'Electro Ball':
            if (defender.stats.spe === 0)
                defender.stats.spe = 1;
            const r = Math.floor(attacker.stats.spe / defender.stats.spe);
            basePower = r >= 4 ? 150 : r >= 3 ? 120 : r >= 2 ? 80 : r >= 1 ? 60 : 40;
            desc.moveBP = basePower;
            break;
        case 'Gyro Ball':
            if (attacker.stats.spe === 0)
                attacker.stats.spe = 1;
            basePower = Math.min(150, Math.floor((25 * defender.stats.spe) / attacker.stats.spe) + 1);
            desc.moveBP = basePower;
            break;
        case 'Punishment':
            basePower = Math.min(200, 60 + 20 * (0, util_2.countBoosts)(gen, defender.boosts));
            desc.moveBP = basePower;
            break;
        case 'Low Kick':
        case 'Grass Knot':
            const w = (0, util_2.getWeight)(defender, desc, 'defender');
            basePower = w >= 200 ? 120 : w >= 100 ? 100 : w >= 50 ? 80 : w >= 25 ? 60 : w >= 10 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Hex':
            basePower = move.bp * (defender.status ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Heavy Slam':
        case 'Heat Crash':
            const wr = (0, util_2.getWeight)(attacker, desc, 'attacker') /
                (0, util_2.getWeight)(defender, desc, 'defender');
            basePower = wr >= 5 ? 120 : wr >= 4 ? 100 : wr >= 3 ? 80 : wr >= 2 ? 60 : 40;
            desc.moveBP = basePower;
            break;
        case 'Stored Power':
        case 'Power Trip':
            basePower = 20 + 20 * (0, util_2.countBoosts)(gen, attacker.boosts);
            desc.moveBP = basePower;
            break;
        case 'Acrobatics':
            basePower = move.bp * (attacker.hasItem('Flying Gem') || !attacker.item ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Assurance':
            basePower = move.bp * (defender.hasAbility('Parental Bond (Child)') ? 2 : 1);
            break;
        case 'Wake-Up Slap':
            basePower = move.bp * (defender.hasStatus('slp') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Smelling Salts':
            basePower = move.bp * (defender.hasStatus('par') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Weather Ball':
            basePower = move.bp * (field.weather && !field.hasWeather('Strong Winds') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Fling':
            basePower = (0, items_1.getFlingPower)(attacker.item, gen.num);
            desc.moveBP = basePower;
            desc.attackerItem = attacker.item;
            break;
        case 'Eruption':
        case 'Water Spout':
            basePower = Math.max(1, Math.floor((150 * attacker.curHP()) / attacker.maxHP()));
            desc.moveBP = basePower;
            break;
        case 'Flail':
        case 'Reversal':
            const p = Math.floor((48 * attacker.curHP()) / attacker.maxHP());
            basePower = p <= 1 ? 200 : p <= 4 ? 150 : p <= 9 ? 100 : p <= 16 ? 80 : p <= 32 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Nature Power':
            if (gen.num === 5) {
                move.category = 'Physical';
                move.target = 'allAdjacent';
                basePower = 100;
                desc.moveName = 'Earthquake';
            }
            else {
                move.category = 'Special';
                move.secondaries = true;
                switch (field.terrain) {
                    case 'Electric':
                        basePower = 90;
                        desc.moveName = 'Thunderbolt';
                        break;
                    case 'Grassy':
                        basePower = 90;
                        desc.moveName = 'Energy Ball';
                        break;
                    case 'Misty':
                        basePower = 95;
                        desc.moveName = 'Moonblast';
                        break;
                    default:
                        basePower = 80;
                        desc.moveName = 'Tri Attack';
                }
            }
            break;
        case 'Triple Kick':
            basePower = hit * 10;
            desc.moveBP = move.hits === 2 ? 30 : move.hits === 3 ? 60 : 10;
            break;
        case 'Crush Grip':
        case 'Wring Out':
            basePower = 100 * Math.floor((defender.curHP() * 4096) / defender.maxHP());
            basePower = Math.floor(Math.floor((120 * basePower + 2048 - 1) / 4096) / 100) || 1;
            desc.moveBP = basePower;
            break;
        default:
            basePower = move.bp;
    }
    if (basePower === 0) {
        return 0;
    }
    const bpMods = calculateBPModsBWXY(gen, attacker, defender, move, field, desc, basePower, hasAteAbilityTypeChange, turnOrder, hit);
    basePower = (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((basePower * (0, util_2.chainMods)(bpMods, 41, 2097152)) / 4096)));
    return basePower;
}
function calculateBPModsBWXY(gen, attacker, defender, move, field, desc, basePower, hasAteAbilityTypeChange, turnOrder, hit) {
    const bpMods = [];
    const defenderItem = (defender.item && defender.item !== '')
        ? defender.item : defender.disabledItem;
    let resistedKnockOffDamage = !defenderItem ||
        (defender.named('Giratina-Origin') && defenderItem === 'Griseous Orb') ||
        (defender.name.includes('Arceus') && defenderItem.includes('Plate')) ||
        (defender.name.includes('Genesect') && defenderItem.includes('Drive')) ||
        (defender.named('Groudon', 'Groudon-Primal') && defenderItem === 'Red Orb') ||
        (defender.named('Kyogre', 'Kyogre-Primal') && defenderItem === 'Blue Orb');
    if (!resistedKnockOffDamage && defenderItem) {
        const item = gen.items.get((0, util_1.toID)(defenderItem));
        resistedKnockOffDamage = !!((item === null || item === void 0 ? void 0 : item.megaStone) &&
            (item.megaStone[defender.name] || Object.values(item.megaStone).includes(defender.name)));
    }
    if (!resistedKnockOffDamage && hit > 1 && !defender.hasAbility('Sticky Hold')) {
        resistedKnockOffDamage = true;
    }
    if ((attacker.hasAbility('Technician') && basePower <= 60) ||
        (attacker.hasAbility('Flare Boost') &&
            attacker.hasStatus('brn') && move.category === 'Special') ||
        (attacker.hasAbility('Toxic Boost') &&
            attacker.hasStatus('psn', 'tox') && move.category === 'Physical')) {
        bpMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Analytic') && (turnOrder !== 'first' || attacker.abilityOn)) {
        bpMods.push(5325);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Sand Force') &&
        field.hasWeather('Sand') &&
        move.hasType('Rock', 'Ground', 'Steel')) {
        bpMods.push(5325);
        desc.attackerAbility = attacker.ability;
        desc.weather = field.weather;
    }
    else if ((attacker.hasAbility('Reckless') && (move.recoil || move.hasCrashDamage)) ||
        (attacker.hasAbility('Iron Fist') && move.flags.punch)) {
        bpMods.push(4915);
        desc.attackerAbility = attacker.ability;
    }
    if (field.attackerSide.isCharge && move.hasType('Electric')) {
        bpMods.push(8192);
        desc.isCharge = true;
    }
    if (defender.hasAbility('Heatproof') && move.hasType('Fire')) {
        bpMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Dry Skin') && move.hasType('Fire')) {
        bpMods.push(5120);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasAbility('Sheer Force') && move.secondaries) {
        bpMods.push(5325);
        desc.attackerAbility = attacker.ability;
    }
    if (attacker.hasAbility('Rivalry') && ![attacker.gender, defender.gender].includes('N')) {
        if (attacker.gender === defender.gender) {
            bpMods.push(5120);
            desc.rivalry = 'buffed';
        }
        else {
            bpMods.push(3072);
            desc.rivalry = 'nerfed';
        }
        desc.attackerAbility = attacker.ability;
    }
    if (attacker.item && (0, items_1.getItemBoostType)(attacker.item) === move.type) {
        bpMods.push(4915);
        desc.attackerItem = attacker.item;
    }
    else if ((attacker.hasItem('Muscle Band') && move.category === 'Physical') ||
        (attacker.hasItem('Wise Glasses') && move.category === 'Special')) {
        bpMods.push(4505);
        desc.attackerItem = attacker.item;
    }
    else if ((attacker.hasItem('Adamant Orb') &&
        attacker.named('Dialga') &&
        move.hasType('Steel', 'Dragon')) ||
        (attacker.hasItem('Lustrous Orb') &&
            attacker.named('Palkia') &&
            move.hasType('Water', 'Dragon')) ||
        (attacker.hasItem('Griseous Orb') &&
            attacker.named('Giratina-Origin') &&
            move.hasType('Ghost', 'Dragon'))) {
        bpMods.push(4915);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem(`${move.type} Gem`)) {
        bpMods.push(gen.num > 5 ? 5325 : 6144);
        desc.attackerItem = attacker.item;
    }
    if ((move.named('Facade') && attacker.hasStatus('brn', 'par', 'psn', 'tox')) ||
        (move.named('Brine') && defender.curHP() <= defender.maxHP() / 2) ||
        (move.named('Venoshock') && defender.hasStatus('psn', 'tox'))) {
        bpMods.push(8192);
        desc.moveBP = basePower * 2;
    }
    else if (gen.num > 5 && move.named('Knock Off') && !resistedKnockOffDamage) {
        bpMods.push(6144);
        desc.moveBP = basePower * 1.5;
    }
    else if (move.named('Solar Beam') && field.hasWeather('Rain', 'Heavy Rain', 'Sand', 'Hail')) {
        bpMods.push(2048);
        desc.moveBP = basePower / 2;
        desc.weather = field.weather;
    }
    if (field.attackerSide.isHelpingHand) {
        bpMods.push(6144);
        desc.isHelpingHand = true;
    }
    if (hasAteAbilityTypeChange) {
        bpMods.push(5325);
        desc.attackerAbility = attacker.ability;
    }
    else if ((attacker.hasAbility('Mega Launcher') && move.flags.pulse) ||
        (attacker.hasAbility('Strong Jaw') && move.flags.bite)) {
        bpMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Tough Claws') && move.flags.contact) {
        bpMods.push(5325);
        desc.attackerAbility = attacker.ability;
    }
    const aura = `${move.type} Aura`;
    const isAttackerAura = attacker.hasAbility(aura);
    const isDefenderAura = defender.hasAbility(aura);
    const isUserAuraBreak = attacker.hasAbility('Aura Break') || defender.hasAbility('Aura Break');
    const isFieldAuraBreak = field.isAuraBreak;
    const isFieldFairyAura = field.isFairyAura && move.type === 'Fairy';
    const isFieldDarkAura = field.isDarkAura && move.type === 'Dark';
    const auraActive = isAttackerAura || isDefenderAura || isFieldFairyAura || isFieldDarkAura;
    const auraBreak = isFieldAuraBreak || isUserAuraBreak;
    if (auraActive) {
        if (auraBreak) {
            bpMods.push(3072);
            desc.attackerAbility = attacker.ability;
            desc.defenderAbility = defender.ability;
        }
        else {
            bpMods.push(5448);
            if (isAttackerAura)
                desc.attackerAbility = attacker.ability;
            if (isDefenderAura)
                desc.defenderAbility = defender.ability;
        }
    }
    if ((0, util_2.isGrounded)(attacker, field)) {
        if ((field.hasTerrain('Electric') && move.hasType('Electric')) ||
            (field.hasTerrain('Grassy') && move.hasType('Grass'))) {
            bpMods.push(6144);
            desc.terrain = field.terrain;
        }
    }
    if ((0, util_2.isGrounded)(defender, field)) {
        if ((field.hasTerrain('Misty') && move.hasType('Dragon')) ||
            (field.hasTerrain('Grassy') && move.named('Bulldoze', 'Earthquake'))) {
            bpMods.push(2048);
            desc.terrain = field.terrain;
        }
    }
    return bpMods;
}
function calculateAttackBWXY(gen, attacker, defender, move, field, desc, isCritical = false) {
    let attack;
    const attackSource = move.named('Foul Play') ? defender : attacker;
    const attackStat = move.category === 'Special' ? 'spa' : 'atk';
    desc.attackEVs =
        move.named('Foul Play')
            ? (0, util_2.getStatDescriptionText)(gen, defender, attackStat, field.defenderSide.isPowerTrick)
            : (0, util_2.getStatDescriptionText)(gen, attacker, attackStat, field.attackerSide.isPowerTrick);
    if (field.attackerSide.isPowerTrick && move.category === 'Physical' && !move.named('Foul Play')) {
        desc.isPowerTrickAttacker = true;
    }
    if (attackSource.boosts[attackStat] === 0 ||
        (isCritical && attackSource.boosts[attackStat] < 0)) {
        attack = attackSource.rawStats[attackStat];
    }
    else if (defender.hasAbility('Unaware')) {
        attack = attackSource.rawStats[attackStat];
        desc.defenderAbility = defender.ability;
    }
    else {
        attack = (0, util_2.getModifiedStat)(attackSource.rawStats[attackStat], attackSource.boosts[attackStat]);
        desc.attackBoost = attackSource.boosts[attackStat];
    }
    if (attacker.hasAbility('Hustle') && move.category === 'Physical') {
        attack = (0, util_2.pokeRound)((attack * 3) / 2);
        desc.attackerAbility = attacker.ability;
    }
    const atMods = calculateAtModsBWXY(attacker, defender, move, field, desc);
    attack = (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((attack * (0, util_2.chainMods)(atMods, 410, 131072)) / 4096)));
    return attack;
}
function calculateAtModsBWXY(attacker, defender, move, field, desc) {
    const atMods = [];
    if (defender.hasAbility('Thick Fat') && move.hasType('Fire', 'Ice')) {
        atMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    if ((attacker.hasAbility('Guts') && attacker.status && move.category === 'Physical') ||
        (attacker.curHP() <= attacker.maxHP() / 3 &&
            ((attacker.hasAbility('Overgrow') && move.hasType('Grass')) ||
                (attacker.hasAbility('Blaze') && move.hasType('Fire')) ||
                (attacker.hasAbility('Torrent') && move.hasType('Water')) ||
                (attacker.hasAbility('Swarm') && move.hasType('Bug')))) ||
        (move.category === 'Special' && attacker.abilityOn && attacker.hasAbility('Plus', 'Minus'))) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Flash Fire') && attacker.abilityOn && move.hasType('Fire')) {
        atMods.push(6144);
        desc.attackerAbility = 'Flash Fire';
    }
    else if ((attacker.hasAbility('Solar Power') &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        move.category === 'Special') ||
        (attacker.named('Cherrim') &&
            attacker.hasAbility('Flower Gift') &&
            field.hasWeather('Sun', 'Harsh Sunshine') &&
            move.category === 'Physical')) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
        desc.weather = field.weather;
    }
    else if ((attacker.hasAbility('Defeatist') && attacker.curHP() <= attacker.maxHP() / 2) ||
        (attacker.hasAbility('Slow Start') && attacker.abilityOn && move.category === 'Physical')) {
        atMods.push(2048);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Huge Power', 'Pure Power') && move.category === 'Physical') {
        atMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    if (field.attackerSide.isFlowerGift &&
        !attacker.hasAbility('Flower Gift') &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        move.category === 'Physical') {
        atMods.push(6144);
        desc.weather = field.weather;
        desc.isFlowerGiftAttacker = true;
    }
    if ((attacker.hasItem('Thick Club') &&
        attacker.named('Cubone', 'Marowak', 'Marowak-Alola') &&
        move.category === 'Physical') ||
        (attacker.hasItem('Deep Sea Tooth') &&
            attacker.named('Clamperl') &&
            move.category === 'Special') ||
        (attacker.hasItem('Light Ball') && attacker.name.startsWith('Pikachu') && !move.isZ)) {
        atMods.push(8192);
        desc.attackerItem = attacker.item;
    }
    else if ((attacker.hasItem('Soul Dew') &&
        attacker.named('Latios', 'Latias', 'Latios-Mega', 'Latias-Mega') &&
        move.category === 'Special') ||
        (attacker.hasItem('Choice Band') && move.category === 'Physical') ||
        (attacker.hasItem('Choice Specs') && move.category === 'Special')) {
        atMods.push(6144);
        desc.attackerItem = attacker.item;
    }
    return atMods;
}
function calculateDefenseBWXY(gen, attacker, defender, move, field, desc, isCritical = false) {
    let defense;
    const defenseStat = move.overrideDefensiveStat || move.category === 'Physical' ? 'def' : 'spd';
    const hitsPhysical = defenseStat === 'def';
    desc.defenseEVs = (0, util_2.getStatDescriptionText)(gen, defender, defenseStat, field.defenderSide.isPowerTrick, field.isWonderRoom);
    if (field.defenderSide.isPowerTrick && (field.isWonderRoom !== hitsPhysical)) {
        desc.isPowerTrickDefender = true;
    }
    const boosts = defender.boosts[defenseStat];
    if (boosts === 0 || (isCritical && boosts > 0) ||
        move.ignoreDefensive) {
        defense = defender.rawStats[defenseStat];
    }
    else if (attacker.hasAbility('Unaware')) {
        defense = defender.rawStats[defenseStat];
        desc.attackerAbility = attacker.ability;
    }
    else {
        defense = (0, util_2.getModifiedStat)(defender.rawStats[defenseStat], boosts);
        desc.defenseBoost = boosts;
    }
    if (field.hasWeather('Sand') && defender.hasType('Rock') && !hitsPhysical) {
        defense = (0, util_2.pokeRound)((defense * 3) / 2);
        desc.weather = field.weather;
    }
    const dfMods = calculateDfModsBWXY(gen, defender, field, desc, hitsPhysical);
    defense = (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((defense * (0, util_2.chainMods)(dfMods, 410, 131072)) / 4096)));
    return defense;
}
function calculateDfModsBWXY(gen, defender, field, desc, hitsPhysical = false) {
    var _a;
    const dfMods = [];
    if (defender.hasAbility('Marvel Scale') && defender.status && hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.named('Cherrim') &&
        defender.hasAbility('Flower Gift') &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        !hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
        desc.weather = field.weather;
    }
    else if (field.defenderSide.isFlowerGift &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        !hitsPhysical) {
        dfMods.push(6144);
        desc.weather = field.weather;
        desc.isFlowerGiftDefender = true;
    }
    if (field.hasTerrain('Grassy') && defender.hasAbility('Grass Pelt') && hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
    }
    if ((!hitsPhysical && defender.hasItem('Soul Dew') &&
        defender.named('Latios', 'Latias', 'Latios-Mega', 'Latias-Mega')) ||
        (defender.hasItem('Eviolite') && ((_a = gen.species.get((0, util_1.toID)(defender.name))) === null || _a === void 0 ? void 0 : _a.nfe)) ||
        (!hitsPhysical && defender.hasItem('Assault Vest'))) {
        dfMods.push(6144);
        desc.defenderItem = defender.item;
    }
    if ((defender.hasItem('Metal Powder') && defender.named('Ditto') && hitsPhysical) ||
        (defender.hasItem('Deep Sea Scale') && defender.named('Clamperl') && !hitsPhysical)) {
        dfMods.push(8192);
        desc.defenderItem = defender.item;
    }
    if (defender.hasAbility('Fur Coat') && hitsPhysical) {
        dfMods.push(8192);
        desc.defenderAbility = defender.ability;
    }
    return dfMods;
}
function calculateBaseDamageBWXY(gen, attacker, basePower, attack, defense, move, field, desc, isCritical = false) {
    let baseDamage = (0, util_2.getBaseDamage)(attacker.level, basePower, attack, defense);
    const isSpread = field.gameType !== 'Singles' &&
        ['allAdjacent', 'allAdjacentFoes'].includes(move.target);
    if (isSpread) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 3072) / 4096);
    }
    if (attacker.hasAbility('Parental Bond (Child)')) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 2048) / 4096);
    }
    if ((field.hasWeather('Sun', 'Harsh Sunshine') && move.hasType('Fire')) ||
        (field.hasWeather('Rain', 'Heavy Rain') && move.hasType('Water'))) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 6144) / 4096);
        desc.weather = field.weather;
    }
    else if ((field.hasWeather('Sun') && move.hasType('Water')) ||
        (field.hasWeather('Rain') && move.hasType('Fire'))) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 2048) / 4096);
        desc.weather = field.weather;
    }
    if (isCritical) {
        baseDamage = Math.floor((0, util_2.OF32)(baseDamage * (gen.num > 5 ? 1.5 : 2)));
        desc.isCritical = isCritical;
    }
    return baseDamage;
}
function calculateFinalModsBWXY(gen, attacker, defender, move, field, desc, isCritical = false, typeEffectiveness, hitCount = 0) {
    const finalMods = [];
    if (field.defenderSide.isReflect && move.category === 'Physical' && !isCritical) {
        finalMods.push(field.gameType !== 'Singles' ? (gen.num > 5 ? 2732 : 2703) : 2048);
        desc.isReflect = true;
    }
    else if (field.defenderSide.isLightScreen && move.category === 'Special' && !isCritical) {
        finalMods.push(field.gameType !== 'Singles' ? (gen.num > 5 ? 2732 : 2703) : 2048);
        desc.isLightScreen = true;
    }
    if (defender.hasAbility('Multiscale') && defender.curHP() === defender.maxHP() &&
        hitCount === 0 &&
        !field.defenderSide.isSR && (!field.defenderSide.spikes || defender.hasType('Flying')) &&
        !attacker.hasAbility('Parental Bond (Child)')) {
        finalMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasAbility('Tinted Lens') && typeEffectiveness < 1) {
        finalMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    if (field.defenderSide.isFriendGuard) {
        finalMods.push(3072);
        desc.isFriendGuard = true;
    }
    if (attacker.hasAbility('Sniper') && isCritical) {
        finalMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    if (defender.hasAbility('Solid Rock', 'Filter') && typeEffectiveness > 1) {
        finalMods.push(3072);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasItem('Metronome') && move.timesUsedWithMetronome >= 1) {
        const timesUsedWithMetronome = Math.floor(move.timesUsedWithMetronome);
        if (timesUsedWithMetronome <= 4) {
            finalMods.push(4096 + timesUsedWithMetronome * 819);
        }
        else {
            finalMods.push(8192);
        }
        desc.attackerItem = attacker.item;
    }
    if (attacker.hasItem('Expert Belt') && typeEffectiveness > 1 && !move.isZ) {
        finalMods.push(4915);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem('Life Orb')) {
        finalMods.push(5324);
        desc.attackerItem = attacker.item;
    }
    if (move.hasType((0, items_1.getBerryResistType)(defender.item)) &&
        (typeEffectiveness > 1 || move.hasType('Normal')) &&
        hitCount === 0 &&
        !attacker.hasAbility('Unnerve')) {
        finalMods.push(2048);
        desc.defenderItem = defender.item;
    }
    return finalMods;
}
//# sourceMappingURL=gen56.js.map
};
modules["mechanics/gen3"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateADV = calculateADV;
exports.calculateBasePowerADV = calculateBasePowerADV;
exports.calculateBPModsADV = calculateBPModsADV;
exports.calculateAttackADV = calculateAttackADV;
exports.calculateDefenseADV = calculateDefenseADV;
const items_1 = require("../items");
const result_1 = require("../result");
const util_1 = require("./util");
function calculateADV(gen, attacker, defender, move, field) {
    (0, util_1.checkAirLock)(attacker, field);
    (0, util_1.checkAirLock)(defender, field);
    (0, util_1.checkForecast)(attacker, field.weather);
    (0, util_1.checkForecast)(defender, field.weather);
    (0, util_1.checkIntimidate)(gen, attacker, defender);
    (0, util_1.checkIntimidate)(gen, defender, attacker);
    attacker.stats.spe = (0, util_1.getFinalSpeed)(gen, attacker, field, field.attackerSide);
    defender.stats.spe = (0, util_1.getFinalSpeed)(gen, defender, field, field.defenderSide);
    const desc = {
        attackerName: attacker.name,
        moveName: move.name,
        defenderName: defender.name,
    };
    const result = new result_1.Result(gen, attacker, defender, move, field, 0, desc);
    if (move.category === 'Status' && !move.named('Nature Power')) {
        return result;
    }
    if (field.defenderSide.isProtected) {
        desc.isProtected = true;
        return result;
    }
    if (move.name === 'Pain Split') {
        const average = Math.floor((attacker.curHP() + defender.curHP()) / 2);
        const damage = Math.max(0, defender.curHP() - average);
        result.damage = damage;
        return result;
    }
    if (move.named('Weather Ball')) {
        move.type =
            field.hasWeather('Sun') ? 'Fire'
                : field.hasWeather('Rain') ? 'Water'
                    : field.hasWeather('Sand') ? 'Rock'
                        : field.hasWeather('Hail') ? 'Ice'
                            : 'Normal';
        move.category = move.type === 'Rock' ? 'Physical' : 'Special';
        desc.weather = field.weather;
        desc.moveType = move.type;
        desc.moveBP = move.bp;
    }
    else if (move.named('Brick Break')) {
        field.defenderSide.isReflect = false;
        field.defenderSide.isLightScreen = false;
    }
    const typeEffectivenessPrecedenceRules = [
        'Normal',
        'Fire',
        'Water',
        'Electric',
        'Grass',
        'Ice',
        'Fighting',
        'Poison',
        'Ground',
        'Flying',
        'Psychic',
        'Bug',
        'Rock',
        'Ghost',
        'Dragon',
        'Dark',
        'Steel',
    ];
    let firstDefenderType = defender.types[0];
    let secondDefenderType = defender.types[1];
    if (secondDefenderType && firstDefenderType !== secondDefenderType) {
        const firstTypePrecedence = typeEffectivenessPrecedenceRules.indexOf(firstDefenderType);
        const secondTypePrecedence = typeEffectivenessPrecedenceRules.indexOf(secondDefenderType);
        if (firstTypePrecedence > secondTypePrecedence) {
            [firstDefenderType, secondDefenderType] = [secondDefenderType, firstDefenderType];
        }
    }
    const type1Effectiveness = (0, util_1.getMoveEffectiveness)(gen, move, firstDefenderType, field.defenderSide.isForesight);
    const type2Effectiveness = secondDefenderType
        ? (0, util_1.getMoveEffectiveness)(gen, move, secondDefenderType, field.defenderSide.isForesight)
        : 1;
    const typeEffectiveness = type1Effectiveness * type2Effectiveness;
    if (typeEffectiveness === 0) {
        return result;
    }
    if ((defender.hasAbility('Flash Fire') && move.hasType('Fire')) ||
        (defender.hasAbility('Levitate') && move.hasType('Ground')) ||
        (defender.hasAbility('Volt Absorb') && move.hasType('Electric')) ||
        (defender.hasAbility('Water Absorb') && move.hasType('Water')) ||
        (defender.hasAbility('Wonder Guard') && !move.hasType('???') && typeEffectiveness <= 1) ||
        (defender.hasAbility('Soundproof') && move.flags.sound)) {
        desc.defenderAbility = defender.ability;
        return result;
    }
    desc.HPEVs = (0, util_1.getStatDescriptionText)(gen, defender, 'hp');
    const fixedDamage = (0, util_1.handleFixedDamageMoves)(attacker, move);
    if (fixedDamage) {
        result.damage = fixedDamage;
        return result;
    }
    if (move.hits > 1) {
        desc.hits = move.hits;
    }
    let bp = calculateBasePowerADV(attacker, defender, move, desc);
    if (bp === 0) {
        return result;
    }
    bp = calculateBPModsADV(attacker, move, desc, bp);
    const isCritical = move.isCrit && !defender.hasAbility('Battle Armor', 'Shell Armor');
    const at = calculateAttackADV(gen, attacker, defender, move, desc, isCritical);
    const df = calculateDefenseADV(gen, defender, move, desc, isCritical);
    const lv = attacker.level;
    let baseDamage = Math.floor(Math.floor((Math.floor((2 * lv) / 5 + 2) * at * bp) / df) / 50);
    baseDamage = calculateFinalModsADV(baseDamage, attacker, move, field, desc, isCritical);
    baseDamage = Math.floor(baseDamage * type1Effectiveness);
    baseDamage = Math.floor(baseDamage * type2Effectiveness);
    const damage = [];
    for (let i = 85; i <= 100; i++) {
        damage[i - 85] = Math.max(1, Math.floor((baseDamage * i) / 100));
    }
    result.damage = damage;
    if (move.timesUsed > 1 || move.hits > 1) {
        const origDefBoost = desc.defenseBoost;
        const origAtkBoost = desc.attackBoost;
        let numAttacks = 1;
        if (move.timesUsed > 1) {
            desc.moveTurns = `over ${move.timesUsed} turns`;
            numAttacks = move.timesUsed;
        }
        else {
            numAttacks = move.hits;
        }
        let usedItems = [false, false];
        const damageMatrix = [damage];
        for (let times = 1; times < numAttacks; times++) {
            usedItems = (0, util_1.checkMultihitBoost)(gen, attacker, defender, move, field, desc, usedItems[0], usedItems[1]);
            const newAt = calculateAttackADV(gen, attacker, defender, move, desc, isCritical);
            let newBp = calculateBasePowerADV(attacker, defender, move, desc, times + 1);
            newBp = calculateBPModsADV(attacker, move, desc, newBp);
            let newBaseDmg = Math.floor(Math.floor((Math.floor((2 * lv) / 5 + 2) * newAt * newBp) / df) / 50);
            newBaseDmg = calculateFinalModsADV(newBaseDmg, attacker, move, field, desc, isCritical);
            newBaseDmg = Math.floor(newBaseDmg * type1Effectiveness);
            newBaseDmg = Math.floor(newBaseDmg * type2Effectiveness);
            const damage = [];
            for (let i = 85; i <= 100; i++) {
                const newFinalDamage = Math.max(1, Math.floor((newBaseDmg * i) / 100));
                damage[i - 85] = newFinalDamage;
            }
            damageMatrix[times] = damage;
        }
        result.damage = damageMatrix;
        desc.defenseBoost = origDefBoost;
        desc.attackBoost = origAtkBoost;
    }
    return result;
}
function calculateBasePowerADV(attacker, defender, move, desc, hit = 1) {
    let bp = move.bp;
    switch (move.name) {
        case 'Flail':
        case 'Reversal':
            const p = Math.floor((48 * attacker.curHP()) / attacker.maxHP());
            bp = p <= 1 ? 200 : p <= 4 ? 150 : p <= 9 ? 100 : p <= 16 ? 80 : p <= 32 ? 40 : 20;
            desc.moveBP = bp;
            break;
        case 'Eruption':
        case 'Water Spout':
            bp = Math.max(1, Math.floor((150 * attacker.curHP()) / attacker.maxHP()));
            desc.moveBP = bp;
            break;
        case 'Low Kick':
            const w = defender.weightkg;
            bp = w >= 200 ? 120 : w >= 100 ? 100 : w >= 50 ? 80 : w >= 25 ? 60 : w >= 10 ? 40 : 20;
            desc.moveBP = bp;
            break;
        case 'Facade':
            if (attacker.hasStatus('par', 'psn', 'tox', 'brn')) {
                bp = move.bp * 2;
                desc.moveBP = bp;
            }
            break;
        case 'Nature Power':
            move.category = 'Physical';
            bp = 60;
            desc.moveName = 'Swift';
            break;
        case 'Triple Kick':
            bp = hit * 10;
            desc.moveBP = move.hits === 2 ? 30 : move.hits === 3 ? 60 : 10;
            break;
        default:
            bp = move.bp;
    }
    return bp;
}
function calculateBPModsADV(attacker, move, desc, basePower) {
    if (attacker.curHP() <= attacker.maxHP() / 3 &&
        ((attacker.hasAbility('Overgrow') && move.hasType('Grass')) ||
            (attacker.hasAbility('Blaze') && move.hasType('Fire')) ||
            (attacker.hasAbility('Torrent') && move.hasType('Water')) ||
            (attacker.hasAbility('Swarm') && move.hasType('Bug')))) {
        basePower = Math.floor(basePower * 1.5);
        desc.attackerAbility = attacker.ability;
    }
    return basePower;
}
function calculateAttackADV(gen, attacker, defender, move, desc, isCritical = false) {
    const isPhysical = move.category === 'Physical';
    const attackStat = isPhysical ? 'atk' : 'spa';
    desc.attackEVs = (0, util_1.getStatDescriptionText)(gen, attacker, attackStat);
    let at = attacker.rawStats[attackStat];
    if (isPhysical && attacker.hasAbility('Huge Power', 'Pure Power')) {
        at *= 2;
        desc.attackerAbility = attacker.ability;
    }
    if (!attacker.hasItem('Sea Incense') && (move.hasType((0, items_1.getItemBoostType)(attacker.item))) ||
        (move.named('Struggle') && (0, items_1.getItemBoostType)(attacker.item) === 'Normal')) {
        at = Math.floor(at * 1.1);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem('Sea Incense') && move.hasType('Water')) {
        at = Math.floor(at * 1.05);
        desc.attackerItem = attacker.item;
    }
    else if ((isPhysical && attacker.hasItem('Choice Band')) ||
        (!isPhysical && attacker.hasItem('Soul Dew') && attacker.named('Latios', 'Latias'))) {
        at = Math.floor(at * 1.5);
        desc.attackerItem = attacker.item;
    }
    else if ((!isPhysical && attacker.hasItem('Deep Sea Tooth') && attacker.named('Clamperl')) ||
        (!isPhysical && attacker.hasItem('Light Ball') && attacker.named('Pikachu')) ||
        (isPhysical && attacker.hasItem('Thick Club') && attacker.named('Cubone', 'Marowak'))) {
        at *= 2;
        desc.attackerItem = attacker.item;
    }
    if (defender.hasAbility('Thick Fat') && (move.hasType('Fire', 'Ice'))) {
        at = Math.floor(at / 2);
        desc.defenderAbility = defender.ability;
    }
    if ((isPhysical &&
        (attacker.hasAbility('Hustle') || (attacker.hasAbility('Guts') && attacker.status))) ||
        (!isPhysical && attacker.abilityOn && attacker.hasAbility('Plus', 'Minus'))) {
        at = Math.floor(at * 1.5);
        desc.attackerAbility = attacker.ability;
    }
    const attackBoost = attacker.boosts[attackStat];
    if (attackBoost > 0 || (!isCritical && attackBoost < 0)) {
        at = (0, util_1.getModifiedStat)(at, attackBoost);
        desc.attackBoost = attackBoost;
    }
    return at;
}
function calculateDefenseADV(gen, defender, move, desc, isCritical = false) {
    const isPhysical = move.category === 'Physical';
    const defenseStat = isPhysical ? 'def' : 'spd';
    desc.defenseEVs = (0, util_1.getStatDescriptionText)(gen, defender, defenseStat);
    let df = defender.rawStats[defenseStat];
    if (!isPhysical && defender.hasItem('Soul Dew') && defender.named('Latios', 'Latias')) {
        df = Math.floor(df * 1.5);
        desc.defenderItem = defender.item;
    }
    else if ((!isPhysical && defender.hasItem('Deep Sea Scale') && defender.named('Clamperl')) ||
        (isPhysical && defender.hasItem('Metal Powder') && defender.named('Ditto'))) {
        df *= 2;
        desc.defenderItem = defender.item;
    }
    if (isPhysical && defender.hasAbility('Marvel Scale') && defender.status) {
        df = Math.floor(df * 1.5);
        desc.defenderAbility = defender.ability;
    }
    if (move.named('Explosion', 'Self-Destruct')) {
        df = Math.floor(df / 2);
    }
    const defenseBoost = defender.boosts[defenseStat];
    if (defenseBoost < 0 || (!isCritical && defenseBoost > 0)) {
        df = (0, util_1.getModifiedStat)(df, defenseBoost);
        desc.defenseBoost = defenseBoost;
    }
    return df;
}
function calculateFinalModsADV(baseDamage, attacker, move, field, desc, isCritical = false) {
    const isPhysical = move.category === 'Physical';
    if (attacker.hasStatus('brn') && isPhysical && !attacker.hasAbility('Guts')) {
        baseDamage = Math.floor(baseDamage / 2);
        desc.isBurned = true;
    }
    if (!isCritical) {
        const screenMultiplier = field.gameType !== 'Singles' ? 2 / 3 : 1 / 2;
        if (isPhysical && field.defenderSide.isReflect) {
            baseDamage = Math.floor(baseDamage * screenMultiplier);
            desc.isReflect = true;
        }
        else if (!isPhysical && field.defenderSide.isLightScreen) {
            baseDamage = Math.floor(baseDamage * screenMultiplier);
            desc.isLightScreen = true;
        }
    }
    if (field.gameType !== 'Singles' && move.target === 'allAdjacentFoes') {
        baseDamage = Math.floor(baseDamage / 2);
    }
    if ((field.hasWeather('Sun') && move.hasType('Fire')) ||
        (field.hasWeather('Rain') && move.hasType('Water'))) {
        baseDamage = Math.floor(baseDamage * 1.5);
        desc.weather = field.weather;
    }
    else if ((field.hasWeather('Sun') && move.hasType('Water')) ||
        (field.hasWeather('Rain') && move.hasType('Fire')) ||
        (move.named('Solar Beam') && field.hasWeather('Rain', 'Sand', 'Hail'))) {
        baseDamage = Math.floor(baseDamage / 2);
        desc.weather = field.weather;
    }
    if (attacker.hasAbility('Flash Fire') && attacker.abilityOn && move.hasType('Fire')) {
        baseDamage = Math.floor(baseDamage * 1.5);
        desc.attackerAbility = 'Flash Fire';
    }
    baseDamage = (move.category === 'Physical' ? Math.max(1, baseDamage) : baseDamage) + 2;
    if (isCritical) {
        baseDamage *= 2;
        desc.isCritical = true;
    }
    if (move.named('Pursuit') && field.defenderSide.isSwitching === 'out') {
        baseDamage = Math.floor(baseDamage * 2);
        desc.isSwitching = 'out';
    }
    if (move.named('Weather Ball') && field.weather) {
        baseDamage *= 2;
        desc.moveBP = move.bp * 2;
    }
    if (field.attackerSide.isCharge && move.hasType('Electric')) {
        baseDamage *= 2;
        desc.isCharge = true;
    }
    if (field.attackerSide.isHelpingHand) {
        baseDamage = Math.floor(baseDamage * 1.5);
        desc.isHelpingHand = true;
    }
    if (move.hasType(...attacker.types)) {
        baseDamage = Math.floor(baseDamage * 1.5);
    }
    return baseDamage;
}
//# sourceMappingURL=gen3.js.map
};
modules["mechanics/util"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isGrounded = isGrounded;
exports.getModifiedStat = getModifiedStat;
exports.computeFinalStats = computeFinalStats;
exports.getFinalSpeed = getFinalSpeed;
exports.getMoveEffectiveness = getMoveEffectiveness;
exports.checkAirLock = checkAirLock;
exports.checkTeraformZero = checkTeraformZero;
exports.checkForecast = checkForecast;
exports.checkItem = checkItem;
exports.checkRawStatChanges = checkRawStatChanges;
exports.checkIntimidate = checkIntimidate;
exports.checkDownload = checkDownload;
exports.checkWindRider = checkWindRider;
exports.checkEntryBoostAbilities = checkEntryBoostAbilities;
exports.checkInfiltrator = checkInfiltrator;
exports.checkSeedBoost = checkSeedBoost;
exports.checkMultihitBoost = checkMultihitBoost;
exports.chainMods = chainMods;
exports.getBaseDamage = getBaseDamage;
exports.getQPBoostedStat = getQPBoostedStat;
exports.isQPActive = isQPActive;
exports.getFinalDamage = getFinalDamage;
exports.getShellSideArmCategory = getShellSideArmCategory;
exports.getWeight = getWeight;
exports.getStabMod = getStabMod;
exports.getStellarStabMod = getStellarStabMod;
exports.countBoosts = countBoosts;
exports.getStatDescriptionText = getStatDescriptionText;
exports.handleFixedDamageMoves = handleFixedDamageMoves;
exports.pokeRound = pokeRound;
exports.OF16 = OF16;
exports.OF32 = OF32;
const util_1 = require("../util");
const stats_1 = require("../stats");
const EV_ITEMS = [
    'Macho Brace',
    'Power Anklet',
    'Power Band',
    'Power Belt',
    'Power Bracer',
    'Power Lens',
    'Power Weight',
];
function isGrounded(pokemon, field) {
    return (field.isGravity || pokemon.hasItem('Iron Ball') ||
        (!pokemon.hasType('Flying') &&
            !pokemon.hasAbility('Levitate', 'Eelevate') &&
            !pokemon.hasItem('Air Balloon')));
}
function getModifiedStat(stat, mod, gen) {
    if (gen && (gen.num === 1 || gen.num === 2)) {
        if (mod >= 0) {
            const pastGenBoostTable = [1, 1.5, 2, 2.5, 3, 3.5, 4];
            stat = Math.floor(stat * pastGenBoostTable[mod]);
        }
        else {
            const numerators = [100, 66, 50, 40, 33, 28, 25];
            stat = Math.floor((stat * numerators[-mod]) / 100);
        }
        return Math.min(999, Math.max(1, stat));
    }
    const numerator = 0;
    const denominator = 1;
    const modernGenBoostTable = [
        [2, 8],
        [2, 7],
        [2, 6],
        [2, 5],
        [2, 4],
        [2, 3],
        [2, 2],
        [3, 2],
        [4, 2],
        [5, 2],
        [6, 2],
        [7, 2],
        [8, 2],
    ];
    stat = OF16(stat * modernGenBoostTable[6 + mod][numerator]);
    stat = Math.floor(stat / modernGenBoostTable[6 + mod][denominator]);
    return stat;
}
function computeFinalStats(gen, attacker, defender, field, ...stats) {
    const sides = [[attacker, field.attackerSide], [defender, field.defenderSide]];
    for (const [pokemon, side] of sides) {
        for (const stat of stats) {
            if (stat === 'spe') {
                pokemon.stats.spe = getFinalSpeed(gen, pokemon, field, side);
            }
            else {
                pokemon.stats[stat] = getModifiedStat(pokemon.rawStats[stat], pokemon.boosts[stat], gen);
            }
        }
    }
}
function getFinalSpeed(gen, pokemon, field, side) {
    const weather = field.weather || '';
    const terrain = field.terrain;
    let speed = getModifiedStat(pokemon.rawStats.spe, pokemon.boosts.spe, gen);
    const speedMods = [];
    if (side.isTailwind)
        speedMods.push(8192);
    if ((pokemon.hasAbility('Unburden') && pokemon.abilityOn) ||
        (pokemon.hasAbility('Chlorophyll') && weather.includes('Sun')) ||
        (pokemon.hasAbility('Sand Rush') && weather === 'Sand') ||
        (pokemon.hasAbility('Swift Swim') && weather.includes('Rain')) ||
        (pokemon.hasAbility('Slush Rush') && ['Hail', 'Snow'].includes(weather)) ||
        (pokemon.hasAbility('Surge Surfer') && terrain === 'Electric')) {
        speedMods.push(8192);
    }
    else if (pokemon.hasAbility('Quick Feet') && pokemon.status) {
        speedMods.push(6144);
    }
    else if (pokemon.hasAbility('Slow Start') && pokemon.abilityOn) {
        speedMods.push(2048);
    }
    else if (isQPActive(pokemon, field) && getQPBoostedStat(pokemon, gen) === 'spe') {
        speedMods.push(6144);
    }
    if (!(pokemon.hasAbility('Unburden') && pokemon.abilityOn)) {
        if (pokemon.hasItem('Choice Scarf')) {
            speedMods.push(6144);
        }
        else if (pokemon.hasItem('Iron Ball', ...EV_ITEMS)) {
            speedMods.push(2048);
        }
        else if (pokemon.hasItem('Quick Powder') && pokemon.named('Ditto')) {
            speedMods.push(8192);
        }
    }
    speed = OF32(pokeRound((speed * chainMods(speedMods, 410, 131172)) / 4096));
    if (pokemon.hasStatus('par') && !pokemon.hasAbility('Quick Feet')) {
        speed = Math.floor(OF32(speed * (gen.num >= 7 || gen.num === 0 ? 50 : 25)) / 100);
    }
    speed = Math.min(gen.num <= 2 ? 999 : 10000, speed);
    return Math.max(0, speed);
}
function getMoveEffectiveness(gen, move, type, isGhostRevealed, isGravity, isRingTarget) {
    if (isGhostRevealed && type === 'Ghost' && move.hasType('Normal', 'Fighting')) {
        return 1;
    }
    else if (isGravity && type === 'Flying' && move.hasType('Ground')) {
        return 1;
    }
    else if (move.named('Freeze-Dry') && type === 'Water') {
        return 2;
    }
    else if (move.named('Nihil Light') && type === 'Fairy') {
        return 1;
    }
    else {
        let effectiveness = gen.types.get((0, util_1.toID)(move.type)).effectiveness[type];
        if (effectiveness === 0 && isRingTarget) {
            effectiveness = 1;
        }
        if (move.named('Flying Press')) {
            effectiveness *= gen.types.get('flying').effectiveness[type];
        }
        return effectiveness;
    }
}
function checkAirLock(pokemon, field) {
    if (pokemon.hasAbility('Air Lock', 'Cloud Nine')) {
        field.weather = undefined;
    }
}
function checkTeraformZero(pokemon, field) {
    if (pokemon.hasAbility('Teraform Zero') && pokemon.abilityOn) {
        field.weather = undefined;
        field.terrain = undefined;
    }
}
function checkForecast(pokemon, weather) {
    if (pokemon.hasAbility('Forecast') && pokemon.named('Castform')) {
        switch (weather) {
            case 'Sun':
            case 'Harsh Sunshine':
                pokemon.types = ['Fire'];
                break;
            case 'Rain':
            case 'Heavy Rain':
                pokemon.types = ['Water'];
                break;
            case 'Hail':
            case 'Snow':
                pokemon.types = ['Ice'];
                break;
            default:
                pokemon.types = ['Normal'];
        }
    }
}
function checkItem(pokemon, magicRoomActive) {
    if (pokemon.gen.num === 4 && pokemon.hasItem('Iron Ball'))
        return;
    if (pokemon.hasAbility('Klutz') && !EV_ITEMS.includes(pokemon.item) ||
        magicRoomActive) {
        pokemon.disabledItem = pokemon.item;
        pokemon.item = '';
    }
}
function checkRawStatChanges(pokemon, powerTrickActive, wonderRoomActive) {
    if (powerTrickActive) {
        [pokemon.rawStats.atk, pokemon.rawStats.def] = [pokemon.rawStats.def, pokemon.rawStats.atk];
    }
    if (wonderRoomActive) {
        [pokemon.rawStats.def, pokemon.rawStats.spd] = [pokemon.rawStats.spd, pokemon.rawStats.def];
    }
}
function checkIntimidate(gen, source, target) {
    const blocked = target.hasAbility('Clear Body', 'White Smoke', 'Hyper Cutter', 'Full Metal Body') ||
        ((gen.num >= 8 || gen.num === 0) &&
            target.hasAbility('Inner Focus', 'Own Tempo', 'Oblivious', 'Scrappy')) ||
        target.hasItem('Clear Amulet');
    if (source.hasAbility('Intimidate') && source.abilityOn && !blocked) {
        if (target.hasAbility('Contrary', 'Defiant', 'Guard Dog')) {
            target.boosts.atk = Math.min(6, target.boosts.atk + 1);
        }
        else if (target.hasAbility('Simple')) {
            target.boosts.atk = Math.max(-6, target.boosts.atk - 2);
        }
        else {
            target.boosts.atk = Math.max(-6, target.boosts.atk - 1);
        }
        if (target.hasAbility('Competitive')) {
            target.boosts.spa = Math.min(6, target.boosts.spa + 2);
        }
    }
}
function checkDownload(source, target, wonderRoomActive) {
    if (source.hasAbility('Download')) {
        let def = target.stats.def;
        let spd = target.stats.spd;
        if (wonderRoomActive)
            [def, spd] = [spd, def];
        if (spd <= def) {
            source.boosts.spa = Math.min(6, source.boosts.spa + 1);
        }
        else {
            source.boosts.atk = Math.min(6, source.boosts.atk + 1);
        }
    }
}
function checkWindRider(source, attackingSide) {
    if (source.hasAbility('Wind Rider') && attackingSide.isTailwind) {
        source.boosts.atk = Math.min(6, source.boosts.atk + 1);
    }
}
function checkEntryBoostAbilities(source, gen) {
    if (source.hasAbility('Intrepid Sword') && (gen.num === 8 || source.abilityOn)) {
        source.boosts.atk = Math.min(6, source.boosts.atk + 1);
    }
    else if (source.hasAbility('Dauntless Shield') && (gen.num === 8 || source.abilityOn)) {
        source.boosts.def = Math.min(6, source.boosts.def + 1);
    }
    else if (source.hasAbility('Embody Aspect (Teal)') && source.named('Ogerpon-Teal-Tera')) {
        source.boosts.spe = Math.min(6, source.boosts.spe + 1);
    }
    else if (source.hasAbility('Embody Aspect (Hearthflame)') && source.named('Ogerpon-Hearthflame-Tera')) {
        source.boosts.atk = Math.min(6, source.boosts.atk + 1);
    }
    else if (source.hasAbility('Embody Aspect (Wellspring)') && source.named('Ogerpon-Wellspring-Tera')) {
        source.boosts.spd = Math.min(6, source.boosts.spd + 1);
    }
    else if (source.hasAbility('Embody Aspect (Cornerstone)') && source.named('Ogerpon-Cornerstone-Tera')) {
        source.boosts.def = Math.min(6, source.boosts.def + 1);
    }
    else if (source.hasAbility('Special Order')) {
        source.boosts.spa = Math.min(6, source.boosts.spa + 1);
    }
}
function checkInfiltrator(pokemon, affectedSide) {
    if (pokemon.hasAbility('Infiltrator')) {
        affectedSide.isReflect = false;
        affectedSide.isLightScreen = false;
        affectedSide.isAuroraVeil = false;
    }
}
function checkSeedBoost(pokemon, field) {
    if (!pokemon.item)
        return;
    if (field.terrain && pokemon.item.includes('Seed')) {
        const terrainSeed = pokemon.item.substring(0, pokemon.item.indexOf(' '));
        if (field.hasTerrain(terrainSeed)) {
            if (terrainSeed === 'Grassy' || terrainSeed === 'Electric') {
                pokemon.boosts.def = pokemon.hasAbility('Contrary')
                    ? Math.max(-6, pokemon.boosts.def - 1)
                    : Math.min(6, pokemon.boosts.def + 1);
            }
            else {
                pokemon.boosts.spd = pokemon.hasAbility('Contrary')
                    ? Math.max(-6, pokemon.boosts.spd - 1)
                    : Math.min(6, pokemon.boosts.spd + 1);
            }
            pokemon.item = '';
        }
    }
}
function checkMultihitBoost(gen, attacker, defender, move, field, desc, attackerUsedItem = false, defenderUsedItem = false) {
    if (move.named('Gyro Ball', 'Electro Ball') && defender.hasAbility('Gooey', 'Tangling Hair')) {
        if (attacker.hasItem('White Herb') && !attackerUsedItem) {
            desc.attackerItem = attacker.item;
            attackerUsedItem = true;
        }
        else {
            attacker.boosts.spe = Math.max(attacker.boosts.spe - 1, -6);
            attacker.stats.spe = getFinalSpeed(gen, attacker, field, field.attackerSide);
            desc.defenderAbility = defender.ability;
        }
    }
    else if (move.named('Power-Up Punch')) {
        attacker.boosts.atk = Math.min(attacker.boosts.atk + 1, 6);
        attacker.stats.atk = getModifiedStat(attacker.rawStats.atk, attacker.boosts.atk, gen);
    }
    const atkSimple = attacker.hasAbility('Simple') ? 2 : 1;
    const defSimple = defender.hasAbility('Simple') ? 2 : 1;
    if ((!defenderUsedItem) &&
        (defender.hasItem('Luminous Moss') && move.hasType('Water')) ||
        (defender.hasItem('Maranga Berry') && move.category === 'Special') ||
        (defender.hasItem('Kee Berry') && move.category === 'Physical')) {
        const defStat = defender.hasItem('Kee Berry') ? 'def' : 'spd';
        if (attacker.hasAbility('Unaware')) {
            desc.attackerAbility = attacker.ability;
        }
        else {
            if (defender.hasAbility('Contrary')) {
                desc.defenderAbility = defender.ability;
                if (defender.hasItem('White Herb') && !defenderUsedItem) {
                    desc.defenderItem = defender.item;
                    defenderUsedItem = true;
                }
                else {
                    defender.boosts[defStat] = Math.max(-6, defender.boosts[defStat] - defSimple);
                }
            }
            else {
                defender.boosts[defStat] = Math.min(6, defender.boosts[defStat] + defSimple);
            }
            if (defSimple === 2)
                desc.defenderAbility = defender.ability;
            defender.stats[defStat] = getModifiedStat(defender.rawStats[defStat], defender.boosts[defStat], gen);
            desc.defenderItem = defender.item;
            defenderUsedItem = true;
        }
    }
    if (defender.hasAbility('Seed Sower')) {
        field.terrain = 'Grassy';
    }
    if (defender.hasAbility('Sand Spit')) {
        field.weather = 'Sand';
    }
    if (defender.hasAbility('Stamina')) {
        if (attacker.hasAbility('Unaware')) {
            desc.attackerAbility = attacker.ability;
        }
        else {
            defender.boosts.def = Math.min(defender.boosts.def + 1, 6);
            defender.stats.def = getModifiedStat(defender.rawStats.def, defender.boosts.def, gen);
            desc.defenderAbility = defender.ability;
        }
    }
    else if (defender.hasAbility('Water Compaction') && move.hasType('Water')) {
        if (attacker.hasAbility('Unaware')) {
            desc.attackerAbility = attacker.ability;
        }
        else {
            defender.boosts.def = Math.min(defender.boosts.def + 2, 6);
            defender.stats.def = getModifiedStat(defender.rawStats.def, defender.boosts.def, gen);
            desc.defenderAbility = defender.ability;
        }
    }
    else if (defender.hasAbility('Weak Armor')) {
        if (attacker.hasAbility('Unaware')) {
            desc.attackerAbility = attacker.ability;
        }
        else {
            if (defender.hasItem('White Herb') && !defenderUsedItem && defender.boosts.def === 0) {
                desc.defenderItem = defender.item;
                defenderUsedItem = true;
            }
            else {
                defender.boosts.def = Math.max(defender.boosts.def - 1, -6);
                defender.stats.def = getModifiedStat(defender.rawStats.def, defender.boosts.def, gen);
            }
            desc.defenderAbility = defender.ability;
        }
        defender.boosts.spe = Math.min(defender.boosts.spe + 2, 6);
        defender.stats.spe = getFinalSpeed(gen, defender, field, field.defenderSide);
    }
    if (move.dropsStats) {
        if (attacker.hasAbility('Unaware')) {
            desc.attackerAbility = attacker.ability;
        }
        else {
            const stat = move.category === 'Special' ? 'spa' : 'atk';
            let boosts = attacker.boosts[stat];
            if (attacker.hasAbility('Contrary')) {
                boosts = Math.min(6, boosts + move.dropsStats);
                desc.attackerAbility = attacker.ability;
            }
            else {
                boosts = Math.max(-6, boosts - move.dropsStats * atkSimple);
            }
            if (atkSimple === 2)
                desc.attackerAbility = attacker.ability;
            if (attacker.hasItem('White Herb') && attacker.boosts[stat] < 0 && !attackerUsedItem) {
                boosts += move.dropsStats * atkSimple;
                desc.attackerItem = attacker.item;
                attackerUsedItem = true;
            }
            attacker.boosts[stat] = boosts;
            attacker.stats[stat] = getModifiedStat(attacker.rawStats[stat], defender.boosts[stat], gen);
        }
    }
    if (defender.hasAbility('Mummy', 'Wandering Spirit', 'Lingering Aroma') && move.flags.contact) {
        const oldAttackerAbility = attacker.ability;
        attacker.ability = defender.ability;
        if (desc.attackerAbility) {
            desc.defenderAbility = defender.ability;
        }
        if (defender.hasAbility('Wandering Spirit')) {
            defender.ability = oldAttackerAbility;
        }
    }
    return [attackerUsedItem, defenderUsedItem];
}
function chainMods(mods, lowerBound, upperBound) {
    let M = 4096;
    for (const mod of mods) {
        if (mod !== 4096) {
            M = (M * mod + 2048) >> 12;
        }
    }
    return Math.max(Math.min(M, upperBound), lowerBound);
}
function getBaseDamage(level, basePower, attack, defense) {
    return Math.floor(OF32(Math.floor(OF32(OF32(Math.floor((2 * level) / 5 + 2) * basePower) * attack) / defense) / 50 + 2));
}
function getQPBoostedStat(pokemon, gen) {
    if (pokemon.boostedStat && pokemon.boostedStat !== 'auto') {
        return pokemon.boostedStat;
    }
    let bestStat = 'atk';
    for (const stat of ['def', 'spa', 'spd', 'spe']) {
        if (getModifiedStat(pokemon.rawStats[stat], pokemon.boosts[stat], gen) >
            getModifiedStat(pokemon.rawStats[bestStat], pokemon.boosts[bestStat], gen)) {
            bestStat = stat;
        }
    }
    return bestStat;
}
function isQPActive(pokemon, field) {
    if (!pokemon.boostedStat) {
        return false;
    }
    const weather = field.weather || '';
    const terrain = field.terrain;
    return ((pokemon.hasAbility('Protosynthesis') &&
        (weather.includes('Sun') || pokemon.hasItem('Booster Energy'))) ||
        (pokemon.hasAbility('Quark Drive') &&
            (terrain === 'Electric' || pokemon.hasItem('Booster Energy'))) ||
        (pokemon.boostedStat !== 'auto'));
}
function getFinalDamage(baseAmount, i, effectiveness, isBurned, stabMod, finalMod, protect) {
    let damageAmount = Math.floor(OF32(baseAmount * (85 + i)) / 100);
    if (stabMod !== 4096)
        damageAmount = OF32(damageAmount * stabMod) / 4096;
    damageAmount = Math.floor(OF32(pokeRound(damageAmount) * effectiveness));
    if (isBurned)
        damageAmount = Math.floor(damageAmount / 2);
    if (protect)
        damageAmount = pokeRound(OF32(damageAmount * 1024) / 4096);
    return OF16(pokeRound(Math.max(1, OF32(damageAmount * finalMod) / 4096)));
}
function getShellSideArmCategory(source, target, wonderRoomActive) {
    let physicalDamage = source.stats.atk / target.stats.def;
    let specialDamage = source.stats.spa / target.stats.spd;
    if (wonderRoomActive) {
        physicalDamage = source.stats.atk / target.stats.spd;
        specialDamage = source.stats.spa / target.stats.def;
    }
    return physicalDamage > specialDamage ? 'Physical' : 'Special';
}
function getWeight(pokemon, desc, role) {
    let weightHG = pokemon.weightkg * 10;
    const abilityFactor = pokemon.hasAbility('Heavy Metal') ? 2
        : pokemon.hasAbility('Light Metal') ? 0.5
            : 1;
    if (abilityFactor !== 1) {
        weightHG = Math.max(Math.trunc(weightHG * abilityFactor), 1);
        desc[`${role}Ability`] = pokemon.ability;
    }
    if (pokemon.hasItem('Float Stone')) {
        weightHG = Math.max(Math.trunc(weightHG * 0.5), 1);
        desc[`${role}Item`] = pokemon.item;
    }
    return weightHG / 10;
}
function getStabMod(pokemon, move, desc) {
    let stabMod = 4096;
    if (pokemon.hasOriginalType(move.type)) {
        stabMod += 2048;
    }
    else if (pokemon.hasAbility('Protean', 'Libero') && !pokemon.teraType) {
        stabMod += 2048;
        desc.attackerAbility = pokemon.ability;
    }
    const teraType = pokemon.teraType;
    if (teraType === move.type && teraType !== 'Stellar') {
        stabMod += 2048;
        desc.attackerTera = teraType;
    }
    if (pokemon.hasAbility('Adaptability') && pokemon.hasType(move.type)) {
        stabMod += teraType && pokemon.hasOriginalType(teraType) ? 1024 : 2048;
        desc.attackerAbility = pokemon.ability;
    }
    return stabMod;
}
function getStellarStabMod(pokemon, move, stabMod = 1, turns = 0) {
    const isStellarBoosted = pokemon.teraType === 'Stellar' &&
        ((move.isStellarFirstUse && turns === 0) || pokemon.named('Terapagos-Stellar'));
    if (isStellarBoosted) {
        if (pokemon.hasOriginalType(move.type)) {
            stabMod += 2048;
        }
        else {
            stabMod = 4915;
        }
    }
    return stabMod;
}
function countBoosts(gen, boosts) {
    let sum = 0;
    const STATS = gen.num === 1
        ? ['atk', 'def', 'spa', 'spe']
        : ['atk', 'def', 'spa', 'spd', 'spe'];
    for (const stat of STATS) {
        const boost = boosts[stat];
        if (boost && boost > 0)
            sum += boost;
    }
    return sum;
}
function getStatDescriptionText(gen, pokemon, stat, powerTrickActive, wonderRoomActive) {
    const initialStat = stat;
    if (wonderRoomActive) {
        if (stat === 'def') {
            stat = 'spd';
        }
        else if (stat === 'spd') {
            stat = 'def';
        }
    }
    if (powerTrickActive) {
        if (stat === 'atk') {
            stat = 'def';
        }
        else if (stat === 'def') {
            stat = 'atk';
        }
    }
    const nature = gen.natures.get((0, util_1.toID)(pokemon.nature));
    let desc = pokemon.evs[stat] +
        (stat === 'hp' || nature.plus === nature.minus ? ' '
            : nature.plus === stat ? '+ '
                : nature.minus === stat ? '- '
                    : ' ') + stats_1.Stats.displayStat(initialStat);
    if (stat !== initialStat)
        desc += ' (' + stats_1.Stats.displayStat(stat) + ')';
    const iv = pokemon.ivs[stat];
    if (iv !== 31)
        desc += ` ${iv} IVs`;
    return desc;
}
function handleFixedDamageMoves(attacker, move) {
    if (move.named('Seismic Toss', 'Night Shade')) {
        return attacker.level;
    }
    else if (move.named('Dragon Rage')) {
        return 40;
    }
    else if (move.named('Sonic Boom')) {
        return 20;
    }
    return 0;
}
function pokeRound(num) {
    return num % 1 > 0.5 ? Math.ceil(num) : Math.floor(num);
}
function OF16(n) {
    return n > 65535 ? n % 65536 : n;
}
function OF32(n) {
    return n > 4294967295 ? n % 4294967296 : n;
}
//# sourceMappingURL=util.js.map
};
modules["mechanics/gen4"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateDPP = calculateDPP;
exports.calculateBasePowerDPP = calculateBasePowerDPP;
exports.calculateBPModsDPP = calculateBPModsDPP;
exports.calculateAttackDPP = calculateAttackDPP;
exports.calculateDefenseDPP = calculateDefenseDPP;
const items_1 = require("../items");
const result_1 = require("../result");
const util_1 = require("./util");
function calculateDPP(gen, attacker, defender, move, field) {
    var _a;
    (0, util_1.checkAirLock)(attacker, field);
    (0, util_1.checkAirLock)(defender, field);
    (0, util_1.checkForecast)(attacker, field.weather);
    (0, util_1.checkForecast)(defender, field.weather);
    (0, util_1.checkItem)(attacker);
    (0, util_1.checkItem)(defender);
    (0, util_1.checkRawStatChanges)(attacker, field.attackerSide.isPowerTrick);
    (0, util_1.checkRawStatChanges)(defender, field.defenderSide.isPowerTrick);
    (0, util_1.checkIntimidate)(gen, attacker, defender);
    (0, util_1.checkIntimidate)(gen, defender, attacker);
    (0, util_1.checkDownload)(attacker, defender);
    (0, util_1.checkDownload)(defender, attacker);
    attacker.stats.spe = (0, util_1.getFinalSpeed)(gen, attacker, field, field.attackerSide);
    defender.stats.spe = (0, util_1.getFinalSpeed)(gen, defender, field, field.defenderSide);
    const desc = {
        attackerName: attacker.name,
        moveName: move.name,
        defenderName: defender.name,
    };
    const result = new result_1.Result(gen, attacker, defender, move, field, 0, desc);
    if (move.category === 'Status' && !move.named('Nature Power')) {
        return result;
    }
    if (field.defenderSide.isProtected && !move.breaksProtect) {
        desc.isProtected = true;
        return result;
    }
    if (move.name === 'Pain Split') {
        const average = Math.floor((attacker.curHP() + defender.curHP()) / 2);
        const damage = Math.max(0, defender.curHP() - average);
        result.damage = damage;
        return result;
    }
    const defenderAbilityIgnored = defender.hasAbility('Battle Armor', 'Clear Body', 'Damp', 'Dry Skin', 'Filter', 'Flash Fire', 'Flower Gift', 'Heatproof', 'Hyper Cutter', 'Immunity', 'Inner Focus', 'Insomnia', 'Keen Eye', 'Leaf Guard', 'Levitate', 'Lightning Rod', 'Limber', 'Magma Armor', 'Marvel Scale', 'Motor Drive', 'Oblivious', 'Own Tempo', 'Sand Veil', 'Shell Armor', 'Shield Dust', 'Simple', 'Snow Cloak', 'Solid Rock', 'Soundproof', 'Sticky Hold', 'Storm Drain', 'Sturdy', 'Suction Cups', 'Tangled Feet', 'Thick Fat', 'Unaware', 'Vital Spirit', 'Volt Absorb', 'Water Absorb', 'Water Veil', 'White Smoke', 'Wonder Guard');
    if (attacker.hasAbility('Mold Breaker') && defenderAbilityIgnored) {
        defender.ability = '';
        desc.attackerAbility = attacker.ability;
    }
    const isCritical = move.isCrit && !defender.hasAbility('Battle Armor', 'Shell Armor');
    if (move.named('Weather Ball')) {
        move.type =
            field.hasWeather('Sun') ? 'Fire'
                : field.hasWeather('Rain') ? 'Water'
                    : field.hasWeather('Sand') ? 'Rock'
                        : field.hasWeather('Hail') ? 'Ice'
                            : 'Normal';
        desc.weather = field.weather;
        desc.moveType = move.type;
    }
    else if (move.named('Judgment') && attacker.item && attacker.item.includes('Plate')) {
        move.type = (0, items_1.getItemBoostType)(attacker.item);
    }
    else if (move.named('Natural Gift') && ((_a = attacker.item) === null || _a === void 0 ? void 0 : _a.endsWith('Berry'))) {
        const gift = (0, items_1.getNaturalGift)(gen, attacker.item);
        move.type = gift.t;
        move.bp = gift.p;
        desc.attackerItem = attacker.item;
        desc.moveBP = move.bp;
        desc.moveType = move.type;
    }
    else if (move.named('Brick Break')) {
        field.defenderSide.isReflect = false;
        field.defenderSide.isLightScreen = false;
    }
    if (attacker.hasAbility('Normalize') && !move.named('Struggle')) {
        move.type = 'Normal';
        desc.attackerAbility = attacker.ability;
    }
    const isGhostRevealed = attacker.hasAbility('Scrappy') || field.defenderSide.isForesight;
    function getTypePrecedence(type) {
        if ((move.hasType('Ice') && type === 'Fire') ||
            (move.hasType('Normal', 'Fighting', 'Ghost') && type === 'Ghost')) {
            return 17;
        }
        return [
            'Normal',
            'Fire',
            'Water',
            'Electric',
            'Grass',
            'Ice',
            'Fighting',
            'Poison',
            'Ground',
            'Flying',
            'Psychic',
            'Bug',
            'Rock',
            'Ghost',
            'Dragon',
            'Dark',
            'Steel',
        ].indexOf(type);
    }
    let firstDefenderType = defender.types[0];
    let secondDefenderType = defender.types[1];
    if (secondDefenderType && firstDefenderType !== secondDefenderType) {
        if (getTypePrecedence(firstDefenderType) > getTypePrecedence(secondDefenderType)) {
            [firstDefenderType, secondDefenderType] = [secondDefenderType, firstDefenderType];
        }
    }
    let type1Effectiveness = (0, util_1.getMoveEffectiveness)(gen, move, firstDefenderType, isGhostRevealed, field.isGravity);
    let type2Effectiveness = secondDefenderType
        ? (0, util_1.getMoveEffectiveness)(gen, move, secondDefenderType, isGhostRevealed, field.isGravity)
        : 1;
    let typeEffectiveness = type1Effectiveness * type2Effectiveness;
    if (typeEffectiveness === 0 && move.hasType('Ground') &&
        (defender.hasItem('Iron Ball') && !defender.hasAbility('Klutz'))) {
        if (type1Effectiveness === 0) {
            type1Effectiveness = 1;
        }
        else if (defender.types[1] && type2Effectiveness === 0) {
            type2Effectiveness = 1;
        }
        typeEffectiveness = type1Effectiveness * type2Effectiveness;
    }
    if (typeEffectiveness === 0) {
        return result;
    }
    const ignoresWonderGuard = move.hasType('???') || move.named('Fire Fang');
    if ((!ignoresWonderGuard && defender.hasAbility('Wonder Guard') && typeEffectiveness <= 1) ||
        (move.hasType('Fire') && defender.hasAbility('Flash Fire')) ||
        (move.hasType('Water') && defender.hasAbility('Dry Skin', 'Water Absorb')) ||
        (move.hasType('Electric') && defender.hasAbility('Motor Drive', 'Volt Absorb')) ||
        (move.hasType('Ground') && !field.isGravity &&
            !defender.hasItem('Iron Ball') && defender.hasAbility('Levitate')) ||
        (move.flags.sound && defender.hasAbility('Soundproof'))) {
        desc.defenderAbility = defender.ability;
        return result;
    }
    desc.HPEVs = (0, util_1.getStatDescriptionText)(gen, defender, 'hp');
    const fixedDamage = (0, util_1.handleFixedDamageMoves)(attacker, move);
    if (fixedDamage) {
        result.damage = fixedDamage;
        return result;
    }
    if (move.hits > 1) {
        desc.hits = move.hits;
    }
    const isPhysical = move.category === 'Physical';
    let basePower = calculateBasePowerDPP(gen, attacker, defender, move, field, desc);
    if (basePower === 0) {
        return result;
    }
    basePower = calculateBPModsDPP(attacker, defender, move, field, desc, basePower);
    const attack = calculateAttackDPP(gen, attacker, defender, move, field, desc, isCritical);
    const defense = calculateDefenseDPP(gen, attacker, defender, move, field, desc, isCritical);
    let baseDamage = Math.floor(Math.floor((Math.floor((2 * attacker.level) / 5 + 2) * basePower * attack) / 50) / defense);
    if (attacker.hasStatus('brn') && isPhysical && !attacker.hasAbility('Guts')) {
        baseDamage = Math.floor(baseDamage * 0.5);
        desc.isBurned = true;
    }
    baseDamage = calculateFinalModsDPP(baseDamage, attacker, move, field, desc, isCritical);
    let stabMod = 1;
    if (move.hasType(...attacker.types)) {
        if (attacker.hasAbility('Adaptability')) {
            stabMod = 2;
            desc.attackerAbility = attacker.ability;
        }
        else {
            stabMod = 1.5;
        }
    }
    let filterMod = 1;
    if (defender.hasAbility('Filter', 'Solid Rock') && typeEffectiveness > 1) {
        filterMod = 0.75;
        desc.defenderAbility = defender.ability;
    }
    let metronomeMod = 1;
    if (attacker.hasItem('Metronome') && move.timesUsedWithMetronome >= 1) {
        const timesUsedWithMetronome = Math.floor(move.timesUsedWithMetronome);
        if (timesUsedWithMetronome <= 9) {
            metronomeMod = 1 + 0.1 * timesUsedWithMetronome;
        }
        else {
            metronomeMod = 2;
        }
        desc.attackerItem = attacker.item;
    }
    let ebeltMod = 1;
    if (attacker.hasItem('Expert Belt') && typeEffectiveness > 1) {
        ebeltMod = 1.2;
        desc.attackerItem = attacker.item;
    }
    let tintedMod = 1;
    if (attacker.hasAbility('Tinted Lens') && typeEffectiveness < 1) {
        tintedMod = 2;
        desc.attackerAbility = attacker.ability;
    }
    let berryMod = 1;
    if (move.hasType((0, items_1.getBerryResistType)(defender.item)) &&
        (typeEffectiveness > 1 || move.hasType('Normal'))) {
        berryMod = 0.5;
        desc.defenderItem = defender.item;
    }
    const damage = [];
    for (let i = 0; i < 16; i++) {
        damage[i] = Math.floor((baseDamage * (85 + i)) / 100);
        damage[i] = Math.floor(damage[i] * stabMod);
        damage[i] = Math.floor(damage[i] * type1Effectiveness);
        damage[i] = Math.floor(damage[i] * type2Effectiveness);
        damage[i] = Math.floor(damage[i] * filterMod);
        damage[i] = Math.floor(damage[i] * ebeltMod);
        damage[i] = Math.floor(damage[i] * metronomeMod);
        damage[i] = Math.floor(damage[i] * tintedMod);
        damage[i] = Math.floor(damage[i] * berryMod);
        damage[i] = Math.max(1, damage[i]);
    }
    result.damage = damage;
    if (move.timesUsed > 1 || move.hits > 1) {
        const origDefBoost = desc.defenseBoost;
        const origAtkBoost = desc.attackBoost;
        let numAttacks = 1;
        if (move.timesUsed > 1) {
            desc.moveTurns = `over ${move.timesUsed} turns`;
            numAttacks = move.timesUsed;
        }
        else {
            numAttacks = move.hits;
        }
        let usedItems = [false, false];
        const damageMatrix = [damage];
        for (let times = 1; times < numAttacks; times++) {
            usedItems = (0, util_1.checkMultihitBoost)(gen, attacker, defender, move, field, desc, usedItems[0], usedItems[1]);
            let newBasePower = calculateBasePowerDPP(gen, attacker, defender, move, field, desc);
            newBasePower = calculateBPModsDPP(attacker, defender, move, field, desc, newBasePower);
            const newAtk = calculateAttackDPP(gen, attacker, defender, move, field, desc, isCritical);
            let baseDamage = Math.floor(Math.floor((Math.floor((2 * attacker.level) / 5 + 2) * newBasePower * newAtk) / 50) / defense);
            if (attacker.hasStatus('brn') && isPhysical && !attacker.hasAbility('Guts')) {
                baseDamage = Math.floor(baseDamage * 0.5);
                desc.isBurned = true;
            }
            baseDamage = calculateFinalModsDPP(baseDamage, attacker, move, field, desc, isCritical);
            const damageArray = [];
            for (let i = 0; i < 16; i++) {
                let newFinalDamage = 0;
                newFinalDamage = Math.floor((baseDamage * (85 + i)) / 100);
                newFinalDamage = Math.floor(newFinalDamage * stabMod);
                newFinalDamage = Math.floor(newFinalDamage * type1Effectiveness);
                newFinalDamage = Math.floor(newFinalDamage * type2Effectiveness);
                newFinalDamage = Math.floor(newFinalDamage * filterMod);
                newFinalDamage = Math.floor(newFinalDamage * ebeltMod);
                newFinalDamage = Math.floor(newFinalDamage * metronomeMod);
                newFinalDamage = Math.floor(newFinalDamage * tintedMod);
                newFinalDamage = Math.max(1, newFinalDamage);
                damageArray[i] = newFinalDamage;
            }
            damageMatrix[times] = damageArray;
        }
        result.damage = damageMatrix;
        desc.defenseBoost = origDefBoost;
        desc.attackBoost = origAtkBoost;
    }
    return result;
}
function calculateBasePowerDPP(gen, attacker, defender, move, field, desc, hit = 1) {
    let basePower = move.bp;
    const turnOrder = attacker.stats.spe > defender.stats.spe ? 'first' : 'last';
    switch (move.name) {
        case 'Brine':
            if (defender.curHP() <= defender.maxHP() / 2) {
                basePower *= 2;
                desc.moveBP = basePower;
            }
            break;
        case 'Eruption':
        case 'Water Spout':
            basePower = Math.max(1, Math.floor((basePower * attacker.curHP()) / attacker.maxHP()));
            desc.moveBP = basePower;
            break;
        case 'Facade':
            if (attacker.hasStatus('par', 'psn', 'tox', 'brn')) {
                basePower = move.bp * 2;
                desc.moveBP = basePower;
            }
            break;
        case 'Flail':
        case 'Reversal':
            const p = Math.floor((64 * attacker.curHP()) / attacker.maxHP());
            basePower = p <= 1 ? 200 : p <= 5 ? 150 : p <= 12 ? 100 : p <= 21 ? 80 : p <= 42 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Fling':
            basePower = (0, items_1.getFlingPower)(attacker.item, gen.num);
            desc.moveBP = basePower;
            desc.attackerItem = attacker.item;
            break;
        case 'Grass Knot':
        case 'Low Kick':
            const w = defender.weightkg;
            basePower = w >= 200 ? 120 : w >= 100 ? 100 : w >= 50 ? 80 : w >= 25 ? 60 : w >= 10 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Gyro Ball':
            basePower = Math.min(150, Math.floor((25 * defender.stats.spe) / attacker.stats.spe));
            desc.moveBP = basePower;
            break;
        case 'Payback':
            if (turnOrder !== 'first') {
                basePower *= 2;
                desc.moveBP = basePower;
            }
            break;
        case 'Punishment':
            basePower = Math.min(200, 60 + 20 * (0, util_1.countBoosts)(gen, defender.boosts));
            desc.moveBP = basePower;
            break;
        case 'Pursuit':
            const switching = field.defenderSide.isSwitching === 'out';
            basePower = move.bp * (switching ? 2 : 1);
            if (switching)
                desc.isSwitching = 'out';
            desc.moveBP = basePower;
            break;
        case 'Wake-Up Slap':
            if (defender.hasStatus('slp')) {
                basePower *= 2;
                desc.moveBP = basePower;
            }
            break;
        case 'Nature Power':
            move.category = 'Special';
            move.secondaries = true;
            basePower = 80;
            desc.moveName = 'Tri Attack';
            break;
        case 'Crush Grip':
        case 'Wring Out':
            basePower = Math.floor((defender.curHP() * 120) / defender.maxHP()) + 1;
            desc.moveBP = basePower;
            break;
        case 'Triple Kick':
            basePower = hit * 10;
            desc.moveBP = move.hits === 2 ? 30 : move.hits === 3 ? 60 : 10;
            break;
        case 'Weather Ball':
            basePower = move.bp * (field.weather ? 2 : 1);
            desc.moveBP = basePower;
            break;
        default:
            basePower = move.bp;
    }
    return basePower;
}
function calculateBPModsDPP(attacker, defender, move, field, desc, basePower) {
    if (field.attackerSide.isHelpingHand) {
        basePower = Math.floor(basePower * 1.5);
        desc.isHelpingHand = true;
    }
    if (field.attackerSide.isCharge && move.hasType('Electric')) {
        basePower = Math.floor(basePower * 2);
        desc.isCharge = true;
    }
    if (attacker.hasAbility('Technician') && basePower <= 60) {
        basePower = Math.floor(basePower * 1.5);
        desc.attackerAbility = attacker.ability;
    }
    const isPhysical = move.category === 'Physical';
    if ((attacker.hasItem('Muscle Band') && isPhysical) ||
        (attacker.hasItem('Wise Glasses') && !isPhysical)) {
        basePower = Math.floor(basePower * 1.1);
        desc.attackerItem = attacker.item;
    }
    else if (move.hasType((0, items_1.getItemBoostType)(attacker.item)) ||
        (attacker.hasItem('Adamant Orb') &&
            attacker.named('Dialga') &&
            move.hasType('Steel', 'Dragon')) ||
        (attacker.hasItem('Lustrous Orb') &&
            attacker.named('Palkia') &&
            move.hasType('Water', 'Dragon')) ||
        (attacker.hasItem('Griseous Orb') &&
            attacker.named('Giratina-Origin') &&
            move.hasType('Ghost', 'Dragon')) ||
        (move.named('Struggle') && (0, items_1.getItemBoostType)(attacker.item) === 'Normal')) {
        basePower = Math.floor(basePower * 1.2);
        desc.attackerItem = attacker.item;
    }
    if ((attacker.hasAbility('Reckless') && (move.recoil || move.hasCrashDamage)) ||
        (attacker.hasAbility('Iron Fist') && move.flags.punch)) {
        basePower = Math.floor(basePower * 1.2);
        desc.attackerAbility = attacker.ability;
    }
    else if ((attacker.curHP() <= attacker.maxHP() / 3 &&
        ((attacker.hasAbility('Overgrow') && move.hasType('Grass')) ||
            (attacker.hasAbility('Blaze') && move.hasType('Fire')) ||
            (attacker.hasAbility('Torrent') && move.hasType('Water')) ||
            (attacker.hasAbility('Swarm') && move.hasType('Bug'))))) {
        basePower = Math.floor(basePower * 1.5);
        desc.attackerAbility = attacker.ability;
    }
    if ((defender.hasAbility('Heatproof') && move.hasType('Fire')) ||
        (defender.hasAbility('Thick Fat') && (move.hasType('Fire', 'Ice')))) {
        basePower = Math.floor(basePower * 0.5);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Dry Skin') && move.hasType('Fire')) {
        basePower = Math.floor(basePower * 1.25);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasAbility('Rivalry') && ![attacker.gender, defender.gender].includes('N')) {
        if (attacker.gender === defender.gender) {
            basePower = Math.floor(basePower * 1.25);
            desc.rivalry = 'buffed';
        }
        else {
            basePower = Math.floor(basePower * 0.75);
            desc.rivalry = 'nerfed';
        }
        desc.attackerAbility = attacker.ability;
    }
    return basePower;
}
function calculateAttackDPP(gen, attacker, defender, move, field, desc, isCritical = false) {
    const isPhysical = move.category === 'Physical';
    const attackStat = isPhysical ? 'atk' : 'spa';
    desc.attackEVs =
        (0, util_1.getStatDescriptionText)(gen, attacker, attackStat, field.attackerSide.isPowerTrick);
    if (field.attackerSide.isPowerTrick && isPhysical) {
        desc.isPowerTrickAttacker = true;
    }
    let attack = attacker.rawStats[attackStat];
    const attackBoost = attacker.boosts[attackStat];
    if (defender.hasAbility('Unaware')) {
        desc.defenderAbility = defender.ability;
    }
    else if (attacker.hasAbility('Simple')) {
        attack = getSimpleModifiedStat(attack, attackBoost);
        desc.attackerAbility = attacker.ability;
        desc.attackBoost = attackBoost;
    }
    else if (attackBoost > 0 || (!isCritical && attackBoost < 0)) {
        attack = (0, util_1.getModifiedStat)(attack, attackBoost);
        desc.attackBoost = attackBoost;
    }
    if (isPhysical && attacker.hasAbility('Pure Power', 'Huge Power')) {
        attack *= 2;
        desc.attackerAbility = attacker.ability;
    }
    else if (field.hasWeather('Sun') &&
        (attacker.hasAbility(isPhysical ? 'Flower Gift' : 'Solar Power'))) {
        attack = Math.floor(attack * 1.5);
        desc.attackerAbility = attacker.ability;
        desc.weather = field.weather;
    }
    else if ((isPhysical &&
        (attacker.hasAbility('Hustle') || (attacker.hasAbility('Guts') && attacker.status)) ||
        (!isPhysical && attacker.abilityOn && attacker.hasAbility('Plus', 'Minus')))) {
        attack = Math.floor(attack * 1.5);
        desc.attackerAbility = attacker.ability;
    }
    else if (isPhysical && attacker.hasAbility('Slow Start') && attacker.abilityOn) {
        attack = Math.floor(attack / 2);
        desc.attackerAbility = attacker.ability;
    }
    if (field.attackerSide.isFlowerGift && !attacker.hasAbility('Flower Gift') &&
        field.hasWeather('Sun') && isPhysical) {
        attack = Math.floor(attack * 1.5);
        desc.weather = field.weather;
        desc.isFlowerGiftAttacker = true;
    }
    if ((isPhysical ? attacker.hasItem('Choice Band') : attacker.hasItem('Choice Specs')) ||
        (!isPhysical && attacker.hasItem('Soul Dew') && attacker.named('Latios', 'Latias'))) {
        attack = Math.floor(attack * 1.5);
        desc.attackerItem = attacker.item;
    }
    else if ((attacker.hasItem('Light Ball') && attacker.named('Pikachu')) ||
        (attacker.hasItem('Thick Club') && attacker.named('Cubone', 'Marowak') && isPhysical) ||
        (attacker.hasItem('Deep Sea Tooth') && attacker.named('Clamperl') && !isPhysical)) {
        attack *= 2;
        desc.attackerItem = attacker.item;
    }
    return attack;
}
function calculateDefenseDPP(gen, attacker, defender, move, field, desc, isCritical = false) {
    const isPhysical = move.category === 'Physical';
    const defenseStat = isPhysical ? 'def' : 'spd';
    desc.defenseEVs =
        (0, util_1.getStatDescriptionText)(gen, defender, defenseStat, field.defenderSide.isPowerTrick);
    let defense = defender.rawStats[defenseStat];
    if (field.defenderSide.isPowerTrick && isPhysical) {
        desc.isPowerTrickDefender = true;
    }
    const defenseBoost = defender.boosts[defenseStat];
    if (attacker.hasAbility('Unaware')) {
        desc.attackerAbility = attacker.ability;
    }
    else if (defender.hasAbility('Simple')) {
        defense = getSimpleModifiedStat(defense, defenseBoost);
        desc.defenderAbility = defender.ability;
        desc.defenseBoost = defenseBoost;
    }
    else if (defenseBoost < 0 || (!isCritical && defenseBoost > 0)) {
        defense = (0, util_1.getModifiedStat)(defense, defenseBoost);
        desc.defenseBoost = defenseBoost;
    }
    if (defender.hasAbility('Marvel Scale') && defender.status && isPhysical) {
        defense = Math.floor(defense * 1.5);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Flower Gift') && field.hasWeather('Sun') && !isPhysical) {
        defense = Math.floor(defense * 1.5);
        desc.defenderAbility = defender.ability;
        desc.weather = field.weather;
    }
    else if (field.defenderSide.isFlowerGift && field.hasWeather('Sun') && !isPhysical) {
        defense = Math.floor(defense * 1.5);
        desc.weather = field.weather;
        desc.isFlowerGiftDefender = true;
    }
    if (defender.hasItem('Soul Dew') && defender.named('Latios', 'Latias') && !isPhysical) {
        defense = Math.floor(defense * 1.5);
        desc.defenderItem = defender.item;
    }
    else if ((defender.hasItem('Deep Sea Scale') && defender.named('Clamperl') && !isPhysical) ||
        (defender.hasItem('Metal Powder') && defender.named('Ditto') && isPhysical)) {
        defense *= 2;
        desc.defenderItem = defender.item;
    }
    if (field.hasWeather('Sand') && defender.hasType('Rock') && !isPhysical) {
        defense = Math.floor(defense * 1.5);
        desc.weather = field.weather;
    }
    if (move.named('Explosion') || move.named('Self-Destruct')) {
        defense = Math.floor(defense * 0.5);
    }
    if (defense < 1) {
        defense = 1;
    }
    return defense;
}
function calculateFinalModsDPP(baseDamage, attacker, move, field, desc, isCritical = false) {
    const isPhysical = move.category === 'Physical';
    if (!isCritical) {
        const screenMultiplier = field.gameType !== 'Singles' ? 2 / 3 : 1 / 2;
        if (isPhysical && field.defenderSide.isReflect) {
            baseDamage = Math.floor(baseDamage * screenMultiplier);
            desc.isReflect = true;
        }
        else if (!isPhysical && field.defenderSide.isLightScreen) {
            baseDamage = Math.floor(baseDamage * screenMultiplier);
            desc.isLightScreen = true;
        }
    }
    if (field.gameType !== 'Singles' &&
        ['allAdjacent', 'allAdjacentFoes'].includes(move.target)) {
        baseDamage = Math.floor((baseDamage * 3) / 4);
    }
    if ((field.hasWeather('Sun') && move.hasType('Fire')) ||
        (field.hasWeather('Rain') && move.hasType('Water'))) {
        baseDamage = Math.floor(baseDamage * 1.5);
        desc.weather = field.weather;
    }
    else if ((field.hasWeather('Sun') && move.hasType('Water')) ||
        (field.hasWeather('Rain') && move.hasType('Fire')) ||
        (move.named('Solar Beam') && field.hasWeather('Rain', 'Sand', 'Hail'))) {
        baseDamage = Math.floor(baseDamage * 0.5);
        desc.weather = field.weather;
    }
    if (attacker.hasAbility('Flash Fire') && attacker.abilityOn && move.hasType('Fire')) {
        baseDamage = Math.floor(baseDamage * 1.5);
        desc.attackerAbility = 'Flash Fire';
    }
    baseDamage += 2;
    if (isCritical) {
        if (attacker.hasAbility('Sniper')) {
            baseDamage *= 3;
            desc.attackerAbility = attacker.ability;
        }
        else {
            baseDamage *= 2;
        }
        desc.isCritical = isCritical;
    }
    if (attacker.hasItem('Life Orb')) {
        baseDamage = Math.floor(baseDamage * 1.3);
        desc.attackerItem = attacker.item;
    }
    return baseDamage;
}
function getSimpleModifiedStat(stat, mod) {
    const simpleMod = Math.min(6, Math.max(-6, mod * 2));
    return simpleMod > 0
        ? Math.floor((stat * (2 + simpleMod)) / 2)
        : simpleMod < 0 ? Math.floor((stat * 2) / (2 - simpleMod)) : stat;
}
//# sourceMappingURL=gen4.js.map
};
modules["mechanics/gen12"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateRBYGSC = calculateRBYGSC;
const items_1 = require("../items");
const result_1 = require("../result");
const util_1 = require("./util");
function calculateRBYGSC(gen, attacker, defender, move, field) {
    (0, util_1.computeFinalStats)(gen, attacker, defender, field, 'atk', 'def', 'spa', 'spd', 'spe');
    const desc = {
        attackerName: attacker.name,
        moveName: move.name,
        defenderName: defender.name,
    };
    const result = new result_1.Result(gen, attacker, defender, move, field, 0, desc);
    if (move.category === 'Status') {
        return result;
    }
    if (field.defenderSide.isProtected) {
        desc.isProtected = true;
        return result;
    }
    if (move.name === 'Pain Split') {
        const average = Math.floor((attacker.curHP() + defender.curHP()) / 2);
        const damage = Math.max(0, defender.curHP() - average);
        result.damage = damage;
        return result;
    }
    if (gen.num === 1) {
        const fixedDamage = (0, util_1.handleFixedDamageMoves)(attacker, move);
        if (fixedDamage) {
            result.damage = fixedDamage;
            return result;
        }
    }
    const typeEffectivenessPrecedenceRules = [
        'Normal',
        'Fire',
        'Water',
        'Electric',
        'Grass',
        'Ice',
        'Fighting',
        'Poison',
        'Ground',
        'Flying',
        'Psychic',
        'Bug',
        'Rock',
        'Ghost',
        'Dragon',
        'Dark',
        'Steel',
    ];
    let firstDefenderType = defender.types[0];
    let secondDefenderType = defender.types[1];
    if (secondDefenderType && firstDefenderType !== secondDefenderType && gen.num === 2) {
        const firstTypePrecedence = typeEffectivenessPrecedenceRules.indexOf(firstDefenderType);
        const secondTypePrecedence = typeEffectivenessPrecedenceRules.indexOf(secondDefenderType);
        if (firstTypePrecedence > secondTypePrecedence) {
            [firstDefenderType, secondDefenderType] = [secondDefenderType, firstDefenderType];
        }
    }
    const type1Effectiveness = (0, util_1.getMoveEffectiveness)(gen, move, firstDefenderType, field.defenderSide.isForesight);
    const type2Effectiveness = secondDefenderType
        ? (0, util_1.getMoveEffectiveness)(gen, move, secondDefenderType, field.defenderSide.isForesight)
        : 1;
    const typeEffectiveness = type1Effectiveness * type2Effectiveness;
    if (typeEffectiveness === 0) {
        return result;
    }
    if (gen.num === 2) {
        const fixedDamage = (0, util_1.handleFixedDamageMoves)(attacker, move);
        if (fixedDamage) {
            result.damage = fixedDamage;
            return result;
        }
    }
    if (move.hits > 1) {
        desc.hits = move.hits;
    }
    if (move.named('Flail', 'Reversal')) {
        move.isCrit = false;
        const p = Math.floor((48 * attacker.curHP()) / attacker.maxHP());
        move.bp = p <= 1 ? 200 : p <= 4 ? 150 : p <= 9 ? 100 : p <= 16 ? 80 : p <= 32 ? 40 : 20;
        desc.moveBP = move.bp;
    }
    else if (move.named('Present') && !move.bp) {
        move.bp = 40;
    }
    if (move.bp === 0) {
        return result;
    }
    const isPhysical = move.category === 'Physical';
    const attackStat = isPhysical ? 'atk' : 'spa';
    const defenseStat = isPhysical ? 'def' : 'spd';
    let at = attacker.stats[attackStat];
    let df = defender.stats[defenseStat];
    const ignoreMods = move.isCrit &&
        (gen.num === 1 ||
            (gen.num === 2 && attacker.boosts[attackStat] <= defender.boosts[defenseStat]));
    let lv = attacker.level;
    if (ignoreMods) {
        at = attacker.rawStats[attackStat];
        df = defender.rawStats[defenseStat];
        if (gen.num === 1) {
            lv *= 2;
            desc.isCritical = true;
        }
    }
    else {
        if (attacker.boosts[attackStat] !== 0)
            desc.attackBoost = attacker.boosts[attackStat];
        if (defender.boosts[defenseStat] !== 0)
            desc.defenseBoost = defender.boosts[defenseStat];
        if (isPhysical && attacker.hasStatus('brn')) {
            at = Math.floor(at / 2);
            desc.isBurned = true;
        }
    }
    if (move.named('Explosion', 'Self-Destruct')) {
        df = Math.floor(df / 2);
    }
    if (!ignoreMods) {
        if (isPhysical && field.defenderSide.isReflect) {
            df *= 2;
            desc.isReflect = true;
        }
        else if (!isPhysical && field.defenderSide.isLightScreen) {
            df *= 2;
            desc.isLightScreen = true;
        }
    }
    if ((attacker.named('Pikachu') && attacker.hasItem('Light Ball') && !isPhysical) ||
        (attacker.named('Cubone', 'Marowak') && attacker.hasItem('Thick Club') && isPhysical)) {
        at *= 2;
        desc.attackerItem = attacker.item;
    }
    if (at > 255 || df > 255) {
        at = Math.floor(at / 4) % 256;
        df = Math.floor(df / 4) % 256;
    }
    if (move.named('Present')) {
        const lookup = {
            Normal: 0, Fighting: 1, Flying: 2, Poison: 3, Ground: 4, Rock: 5, Bug: 7,
            Ghost: 8, Steel: 9, '???': 19, Fire: 20, Water: 21, Grass: 22, Electric: 23,
            Psychic: 24, Ice: 25, Dragon: 26, Dark: 27,
        };
        at = 10;
        df = Math.max(lookup[attacker.types[1] ? attacker.types[1] : attacker.types[0]], 1);
        lv = Math.max(lookup[defender.types[1] ? defender.types[1] : defender.types[0]], 1);
    }
    if (defender.named('Ditto') && defender.hasItem('Metal Powder')) {
        df = Math.floor(df * 1.5);
        desc.defenderItem = defender.item;
    }
    let baseDamage = Math.floor(Math.floor((Math.floor((2 * lv) / 5 + 2) * Math.max(1, at) * move.bp) / Math.max(1, df)) / 50);
    if (gen.num === 2 && move.isCrit) {
        baseDamage *= 2;
        desc.isCritical = true;
    }
    if (move.named('Pursuit') && field.defenderSide.isSwitching === 'out') {
        baseDamage = Math.floor(baseDamage * 2);
        desc.isSwitching = 'out';
    }
    const itemBoostType = attacker.hasItem('Dragon Fang')
        ? undefined
        : (0, items_1.getItemBoostType)(attacker.hasItem('Dragon Scale') ? 'Dragon Fang' : attacker.item);
    if (move.hasType(itemBoostType) ||
        (move.named('Struggle') && itemBoostType === 'Normal')) {
        baseDamage = Math.floor(baseDamage * 1.1);
        desc.attackerItem = attacker.item;
    }
    baseDamage = Math.min(997, baseDamage) + 2;
    if ((field.hasWeather('Sun') && move.hasType('Fire')) ||
        (field.hasWeather('Rain') && move.hasType('Water'))) {
        baseDamage = Math.floor(baseDamage * 1.5);
        desc.weather = field.weather;
    }
    else if ((field.hasWeather('Sun') && move.hasType('Water')) ||
        (field.hasWeather('Rain') && (move.hasType('Fire') || move.named('Solar Beam')))) {
        baseDamage = Math.floor(baseDamage / 2);
        desc.weather = field.weather;
    }
    if (move.hasType(...attacker.types)) {
        baseDamage = Math.floor(baseDamage * 1.5);
    }
    if (gen.num === 1) {
        baseDamage = Math.floor(baseDamage * type1Effectiveness);
        baseDamage = Math.floor(baseDamage * type2Effectiveness);
    }
    else {
        baseDamage = Math.floor(baseDamage * typeEffectiveness);
    }
    if (move.named('Flail', 'Reversal')) {
        result.damage = baseDamage;
        return result;
    }
    const damage = [];
    for (let i = 217; i <= 255; i++) {
        if (gen.num === 2) {
            damage[i - 217] = Math.max(1, Math.floor((baseDamage * i) / 255));
        }
        else {
            if (baseDamage === 1) {
                damage[i - 217] = 1;
            }
            else {
                damage[i - 217] = Math.floor((baseDamage * i) / 255);
            }
        }
    }
    result.damage = damage;
    if (move.hits > 1) {
        const damageMatrix = [damage];
        if (move.named('Triple Kick')) {
            desc.moveBP = move.hits === 2 ? 30 : move.hits === 3 ? 60 : 10;
            for (let hit = 1; hit < move.hits; hit++) {
                const tripleKickMulti = move.clone();
                tripleKickMulti.hits = 1;
                tripleKickMulti.bp = (hit + 1) * 10;
                damageMatrix[hit] = calculateRBYGSC(gen, attacker, defender, tripleKickMulti, field).damage;
            }
        }
        else {
            for (let times = 1; times < move.hits; times++) {
                const damage = [];
                for (let damageMultiplier = 217; damageMultiplier <= 255; damageMultiplier++) {
                    let newFinalDamage = 0;
                    if (gen.num === 2) {
                        newFinalDamage = Math.max(1, Math.floor((baseDamage * damageMultiplier) / 255));
                    }
                    else {
                        if (baseDamage === 1) {
                            newFinalDamage = 1;
                        }
                        else {
                            newFinalDamage = Math.floor((baseDamage * damageMultiplier) / 255);
                        }
                    }
                    damage[damageMultiplier - 217] = newFinalDamage;
                }
                damageMatrix[times] = damage;
            }
        }
        result.damage = damageMatrix;
    }
    return result;
}
//# sourceMappingURL=gen12.js.map
};
modules["mechanics/gen789"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateSMSSSV = calculateSMSSSV;
exports.calculateBasePowerSMSSSV = calculateBasePowerSMSSSV;
exports.calculateBPModsSMSSSV = calculateBPModsSMSSSV;
exports.calculateAttackSMSSSV = calculateAttackSMSSSV;
exports.calculateAtModsSMSSSV = calculateAtModsSMSSSV;
exports.calculateDefenseSMSSSV = calculateDefenseSMSSSV;
exports.calculateDfModsSMSSSV = calculateDfModsSMSSSV;
exports.calculateFinalModsSMSSSV = calculateFinalModsSMSSSV;
const util_1 = require("../util");
const items_1 = require("../items");
const result_1 = require("../result");
const util_2 = require("./util");
function calculateSMSSSV(gen, attacker, defender, move, field) {
    var _a;
    (0, util_2.checkAirLock)(attacker, field);
    (0, util_2.checkAirLock)(defender, field);
    (0, util_2.checkTeraformZero)(attacker, field);
    (0, util_2.checkTeraformZero)(defender, field);
    (0, util_2.checkForecast)(attacker, field.weather);
    (0, util_2.checkForecast)(defender, field.weather);
    (0, util_2.checkItem)(attacker, field.isMagicRoom);
    (0, util_2.checkItem)(defender, field.isMagicRoom);
    (0, util_2.checkRawStatChanges)(attacker, field.attackerSide.isPowerTrick, field.isWonderRoom);
    (0, util_2.checkRawStatChanges)(defender, field.defenderSide.isPowerTrick, field.isWonderRoom);
    (0, util_2.checkSeedBoost)(attacker, field);
    (0, util_2.checkSeedBoost)(defender, field);
    (0, util_2.checkEntryBoostAbilities)(attacker, gen);
    (0, util_2.checkEntryBoostAbilities)(defender, gen);
    (0, util_2.computeFinalStats)(gen, attacker, defender, field, 'def', 'spd', 'spe');
    (0, util_2.checkIntimidate)(gen, attacker, defender);
    (0, util_2.checkIntimidate)(gen, defender, attacker);
    (0, util_2.checkDownload)(attacker, defender, field.isWonderRoom);
    (0, util_2.checkDownload)(defender, attacker, field.isWonderRoom);
    (0, util_2.checkWindRider)(attacker, field.attackerSide);
    (0, util_2.checkWindRider)(defender, field.defenderSide);
    if (move.named('Meteor Beam', 'Electro Shot')) {
        attacker.boosts.spa +=
            attacker.hasAbility('Simple') ? 2
                : attacker.hasAbility('Contrary') ? -1
                    : 1;
        attacker.boosts.spa = Math.min(6, Math.max(-6, attacker.boosts.spa));
    }
    (0, util_2.computeFinalStats)(gen, attacker, defender, field, 'atk', 'spa');
    (0, util_2.checkInfiltrator)(attacker, field.defenderSide);
    (0, util_2.checkInfiltrator)(defender, field.attackerSide);
    const desc = {
        attackerName: attacker.name,
        moveName: move.name,
        defenderName: defender.name,
        isDefenderDynamaxed: defender.isDynamaxed,
        isWonderRoom: field.isWonderRoom,
    };
    if (attacker.teraType !== 'Stellar' || move.name === 'Tera Blast' || move.isStellarFirstUse) {
        desc.isStellarFirstUse = attacker.name !== 'Terapagos-Stellar' && move.name === 'Tera Blast' &&
            attacker.teraType === 'Stellar' && move.isStellarFirstUse;
        desc.attackerTera = attacker.teraType;
    }
    if (defender.teraType !== 'Stellar')
        desc.defenderTera = defender.teraType;
    if (move.named('Photon Geyser', 'Light That Burns the Sky') ||
        (move.named('Tera Blast') && attacker.teraType) ||
        (move.named('Tera Starstorm') && attacker.teraType && attacker.named('Terapagos-Stellar'))) {
        move.category = attacker.stats.atk > attacker.stats.spa ? 'Physical' : 'Special';
    }
    const result = new result_1.Result(gen, attacker, defender, move, field, 0, desc);
    if (move.category === 'Status' && !move.named('Nature Power')) {
        return result;
    }
    if (move.flags.punch && attacker.hasItem('Punching Glove')) {
        desc.attackerItem = attacker.item;
        move.flags.contact = 0;
    }
    if (move.named('Shell Side Arm') &&
        (0, util_2.getShellSideArmCategory)(attacker, defender, field.isWonderRoom) === 'Physical') {
        move.category = 'Physical';
        move.flags.contact = 1;
    }
    const breaksProtect = !defender.isDynamaxed &&
        (move.breaksProtect || move.isZ || attacker.isDynamaxed ||
            (attacker.hasAbility('Unseen Fist', 'Piercing Drill') && move.flags.contact)) ||
        move.name === 'G-Max One Blow' || move.name === 'G-Max Rapid Flow';
    if (field.defenderSide.isProtected && !breaksProtect) {
        desc.isProtected = true;
        return result;
    }
    if (move.name === 'Pain Split') {
        const average = Math.floor((attacker.curHP() + defender.curHP()) / 2);
        const damage = Math.max(0, defender.curHP() - average);
        result.damage = damage;
        return result;
    }
    const defenderAbilityIgnored = defender.hasAbility('Armor Tail', 'Aroma Veil', 'Aura Break', 'Battle Armor', 'Big Pecks', 'Bulletproof', 'Clear Body', 'Contrary', 'Damp', 'Dazzling', 'Disguise', 'Dry Skin', 'Earth Eater', 'Eelevate', 'Filter', 'Flash Fire', 'Flower Gift', 'Flower Veil', 'Fluffy', 'Friend Guard', 'Fur Coat', 'Good as Gold', 'Grass Pelt', 'Guard Dog', 'Heatproof', 'Heavy Metal', 'Hyper Cutter', 'Ice Face', 'Ice Scales', 'Illuminate', 'Immunity', 'Inner Focus', 'Insomnia', 'Keen Eye', 'Leaf Guard', 'Levitate', 'Light Metal', 'Lightning Rod', 'Limber', 'Magic Bounce', 'Magma Armor', 'Marvel Scale', "Mind's Eye", 'Mirror Armor', 'Motor Drive', 'Multiscale', 'Oblivious', 'Overcoat', 'Own Tempo', 'Pastel Veil', 'Punk Rock', 'Purifying Salt', 'Queenly Majesty', 'Sand Veil', 'Sap Sipper', 'Shell Armor', 'Shield Dust', 'Simple', 'Snow Cloak', 'Solid Rock', 'Soundproof', 'Sticky Hold', 'Storm Drain', 'Sturdy', 'Suction Cups', 'Sweet Veil', 'Tangled Feet', 'Telepathy', 'Tera Shell', 'Thermal Exchange', 'Thick Fat', 'Unaware', 'Vital Spirit', 'Volt Absorb', 'Water Absorb', 'Water Bubble', 'Water Veil', 'Well-Baked Body', 'White Smoke', 'Wind Rider', 'Wonder Guard', 'Wonder Skin');
    const attackerIgnoresAbility = attacker.hasAbility('Mold Breaker', 'Teravolt', 'Turboblaze');
    const moveIgnoresAbility = move.named('G-Max Drum Solo', 'G-Max Fire Ball', 'G-Max Hydrosnipe', 'Light That Burns the Sky', 'Menacing Moonraze Maelstrom', 'Moongeist Beam', 'Photon Geyser', 'Searing Sunraze Smash', 'Sunsteel Strike');
    if (defenderAbilityIgnored && (attackerIgnoresAbility || moveIgnoresAbility)) {
        if (attackerIgnoresAbility)
            desc.attackerAbility = attacker.ability;
        if (defender.hasItem('Ability Shield')) {
            desc.defenderItem = defender.item;
        }
        else {
            defender.ability = '';
        }
    }
    const ignoresNeutralizingGas = [
        'As One (Glastrier)', 'As One (Spectrier)', 'Battle Bond', 'Comatose',
        'Disguise', 'Gulp Missile', 'Ice Face', 'Multitype', 'Neutralizing Gas',
        'Power Construct', 'RKS System', 'Schooling', 'Shields Down',
        'Stance Change', 'Tera Shift', 'Zen Mode', 'Zero to Hero',
    ];
    if (attacker.hasAbility('Neutralizing Gas') &&
        !ignoresNeutralizingGas.includes(defender.ability || '')) {
        desc.attackerAbility = attacker.ability;
        if (defender.hasItem('Ability Shield')) {
            desc.defenderItem = defender.item;
        }
        else {
            defender.ability = '';
        }
    }
    if (defender.hasAbility('Neutralizing Gas') &&
        !ignoresNeutralizingGas.includes(attacker.ability || '')) {
        desc.defenderAbility = defender.ability;
        if (attacker.hasItem('Ability Shield')) {
            desc.attackerItem = attacker.item;
        }
        else {
            attacker.ability = '';
        }
    }
    const isCritical = !defender.hasAbility('Battle Armor', 'Shell Armor') &&
        (move.isCrit || (attacker.hasAbility('Merciless') && defender.hasStatus('psn', 'tox'))) &&
        move.timesUsed === 1;
    let type = move.type;
    if (move.originalName === 'Weather Ball') {
        const holdingUmbrella = attacker.hasItem('Utility Umbrella');
        const isMegaSol = attacker.hasAbility('Mega Sol');
        type =
            (field.hasWeather('Sun', 'Harsh Sunshine') || isMegaSol) && !holdingUmbrella ? 'Fire'
                : field.hasWeather('Rain', 'Heavy Rain') && !holdingUmbrella ? 'Water'
                    : field.hasWeather('Sand') ? 'Rock'
                        : field.hasWeather('Hail', 'Snow') ? 'Ice'
                            : 'Normal';
        isMegaSol ? desc.attackerAbility = attacker.ability : desc.weather = field.weather;
        desc.moveType = type;
    }
    else if (move.named('Judgment') && attacker.item && attacker.item.includes('Plate')) {
        type = (0, items_1.getItemBoostType)(attacker.item);
    }
    else if (move.originalName === 'Techno Blast' &&
        attacker.item && attacker.item.includes('Drive')) {
        type = (0, items_1.getTechnoBlast)(attacker.item);
        desc.moveType = type;
    }
    else if (move.originalName === 'Multi-Attack' &&
        attacker.item && attacker.item.includes('Memory')) {
        type = (0, items_1.getMultiAttack)(attacker.item);
        desc.moveType = type;
    }
    else if (move.named('Natural Gift') && ((_a = attacker.item) === null || _a === void 0 ? void 0 : _a.endsWith('Berry'))) {
        const gift = (0, items_1.getNaturalGift)(gen, attacker.item);
        type = gift.t;
        desc.moveType = type;
        desc.attackerItem = attacker.item;
    }
    else if (move.named('Nature Power') ||
        (move.originalName === 'Terrain Pulse' && (0, util_2.isGrounded)(attacker, field))) {
        type =
            field.hasTerrain('Electric') ? 'Electric'
                : field.hasTerrain('Grassy') ? 'Grass'
                    : field.hasTerrain('Misty') ? 'Fairy'
                        : field.hasTerrain('Psychic') ? 'Psychic'
                            : 'Normal';
        desc.terrain = field.terrain;
        if (move.isMax) {
            desc.moveType = type;
        }
        if (!(move.named('Nature Power') && attacker.hasAbility('Prankster')) &&
            ((defender.types.includes('Dark') ||
                (field.hasTerrain('Psychic') && (0, util_2.isGrounded)(defender, field))))) {
            desc.moveType = type;
        }
    }
    else if (move.originalName === 'Revelation Dance') {
        if (attacker.teraType) {
            type = attacker.teraType;
        }
        else if (attacker.types[0] === '???' && attacker.types[1]) {
            type = attacker.types[1];
        }
        else {
            type = attacker.types[0];
        }
    }
    else if (move.named('Aura Wheel') && attacker.named('Morpeko-Hangry')) {
        type = 'Dark';
    }
    else if (move.named('Raging Bull')) {
        if (attacker.named('Tauros')) {
            type = 'Normal';
        }
        else if (attacker.named('Tauros-Paldea-Aqua')) {
            type = 'Water';
        }
        else if (attacker.named('Tauros-Paldea-Blaze')) {
            type = 'Fire';
        }
        else if (attacker.named('Tauros-Paldea-Combat')) {
            type = 'Fighting';
        }
        field.defenderSide.isReflect = false;
        field.defenderSide.isLightScreen = false;
        field.defenderSide.isAuroraVeil = false;
    }
    else if (move.named('Ivy Cudgel')) {
        if (attacker.named('Ogerpon') || attacker.name.includes('Ogerpon-Teal')) {
            type = 'Grass';
        }
        else if (attacker.name.includes('Ogerpon-Cornerstone')) {
            type = 'Rock';
        }
        else if (attacker.name.includes('Ogerpon-Hearthflame')) {
            type = 'Fire';
        }
        else if (attacker.name.includes('Ogerpon-Wellspring')) {
            type = 'Water';
        }
    }
    else if (move.named('Tera Starstorm') && attacker.name === 'Terapagos-Stellar') {
        move.target = 'allAdjacentFoes';
        type = 'Stellar';
    }
    else if (move.named('Brick Break', 'Psychic Fangs')) {
        field.defenderSide.isReflect = false;
        field.defenderSide.isLightScreen = false;
        field.defenderSide.isAuroraVeil = false;
    }
    if (attacker.hasAbility('Electromorphosis') && attacker.abilityOn) {
        field.attackerSide.isCharge = true;
    }
    let hasAteAbilityTypeChange = false;
    let isAerilate = false;
    let isPixilate = false;
    let isRefrigerate = false;
    let isGalvanize = false;
    let isLiquidVoice = false;
    let isNormalize = false;
    let isDragonize = false;
    const noTypeChange = move.named('Revelation Dance', 'Judgment', 'Nature Power', 'Techno Blast', 'Multi-Attack', 'Natural Gift', 'Weather Ball', 'Terrain Pulse', 'Struggle') || (move.named('Tera Blast') && attacker.teraType);
    if (!move.isZ && !noTypeChange) {
        const normal = type === 'Normal';
        if ((isAerilate = attacker.hasAbility('Aerilate') && normal)) {
            type = 'Flying';
        }
        else if ((isGalvanize = attacker.hasAbility('Galvanize') && normal)) {
            type = 'Electric';
        }
        else if ((isLiquidVoice = attacker.hasAbility('Liquid Voice') && !!move.flags.sound)) {
            type = 'Water';
        }
        else if ((isPixilate = attacker.hasAbility('Pixilate') && normal)) {
            type = 'Fairy';
        }
        else if ((isRefrigerate = attacker.hasAbility('Refrigerate') && normal)) {
            type = 'Ice';
        }
        else if ((isNormalize = attacker.hasAbility('Normalize'))) {
            type = 'Normal';
        }
        else if ((isDragonize = attacker.hasAbility('Dragonize') && normal)) {
            type = 'Dragon';
        }
        if (isGalvanize || isPixilate || isRefrigerate || isAerilate || isNormalize || isDragonize) {
            desc.attackerAbility = attacker.ability;
            hasAteAbilityTypeChange = true;
        }
        else if (isLiquidVoice) {
            desc.attackerAbility = attacker.ability;
        }
    }
    if (move.named('Tera Blast') && attacker.teraType) {
        type = attacker.teraType;
    }
    move.type = type;
    const isGhostRevealed = attacker.hasAbility('Scrappy') || attacker.hasAbility('Mind\'s Eye') ||
        field.defenderSide.isForesight;
    const isRingTarget = defender.hasItem('Ring Target') && !defender.hasAbility('Klutz');
    const type1Effectiveness = (0, util_2.getMoveEffectiveness)(gen, move, defender.types[0], isGhostRevealed, field.isGravity, isRingTarget);
    const type2Effectiveness = defender.types[1]
        ? (0, util_2.getMoveEffectiveness)(gen, move, defender.types[1], isGhostRevealed, field.isGravity, isRingTarget)
        : 1;
    let typeEffectiveness = type1Effectiveness * type2Effectiveness;
    if (defender.teraType && defender.teraType !== 'Stellar') {
        typeEffectiveness = (0, util_2.getMoveEffectiveness)(gen, move, defender.teraType, isGhostRevealed, field.isGravity, isRingTarget);
    }
    if (typeEffectiveness === 0 && move.hasType('Ground') &&
        defender.hasItem('Iron Ball') && !defender.hasAbility('Klutz')) {
        typeEffectiveness = 1;
    }
    if (typeEffectiveness === 0 && move.named('Thousand Arrows')) {
        typeEffectiveness = 1;
    }
    if (typeEffectiveness === 0) {
        return result;
    }
    if ((move.named('Sky Drop') &&
        (defender.hasType('Flying') || defender.weightkg >= 200 || field.isGravity)) ||
        (move.named('Synchronoise') && !defender.hasType(attacker.types[0]) &&
            (!attacker.types[1] || !defender.hasType(attacker.types[1]))) ||
        (move.named('Dream Eater') &&
            (!(defender.hasStatus('slp') || defender.hasAbility('Comatose')))) ||
        (move.named('Steel Roller') && !field.terrain) ||
        (move.named('Poltergeist') &&
            (!defender.item || ((0, util_2.isQPActive)(defender, field) && defender.hasItem('Booster Energy'))))) {
        return result;
    }
    if ((field.hasWeather('Harsh Sunshine') && move.hasType('Water')) ||
        (field.hasWeather('Heavy Rain') && move.hasType('Fire'))) {
        desc.weather = field.weather;
        return result;
    }
    if (field.hasWeather('Strong Winds') && defender.hasType('Flying') &&
        gen.types.get((0, util_1.toID)(move.type)).effectiveness['Flying'] > 1) {
        typeEffectiveness /= 2;
        desc.weather = field.weather;
    }
    if (move.type === 'Stellar') {
        desc.defenderTera = defender.teraType;
        typeEffectiveness = !defender.teraType ? 1 : 2;
    }
    const turn2typeEffectiveness = typeEffectiveness;
    if (defender.hasAbility('Tera Shell') &&
        defender.curHP() === defender.maxHP() &&
        (!field.defenderSide.isSR && (!field.defenderSide.spikes || defender.hasType('Flying')) ||
            defender.hasItem('Heavy-Duty Boots'))) {
        typeEffectiveness = 0.5;
        desc.defenderAbility = defender.ability;
    }
    if ((defender.hasAbility('Wonder Guard') && typeEffectiveness <= 1) ||
        (move.hasType('Grass') && defender.hasAbility('Sap Sipper')) ||
        (move.hasType('Fire') && defender.hasAbility('Flash Fire', 'Well-Baked Body')) ||
        (move.hasType('Water') && defender.hasAbility('Dry Skin', 'Storm Drain', 'Water Absorb')) ||
        (move.hasType('Electric') &&
            defender.hasAbility('Lightning Rod', 'Motor Drive', 'Volt Absorb')) ||
        (move.hasType('Ground') &&
            !field.isGravity && !move.named('Thousand Arrows') &&
            !defender.hasItem('Iron Ball') && defender.hasAbility('Levitate', 'Eelevate')) ||
        (move.flags.bullet && defender.hasAbility('Bulletproof')) ||
        (move.flags.sound && !move.named('Clangorous Soul') && defender.hasAbility('Soundproof')) ||
        (move.priority > 0 && defender.hasAbility('Queenly Majesty', 'Dazzling', 'Armor Tail')) ||
        (move.hasType('Ground') && defender.hasAbility('Earth Eater')) ||
        (move.flags.wind && defender.hasAbility('Wind Rider'))) {
        desc.defenderAbility = defender.ability;
        return result;
    }
    if (move.hasType('Ground') && !move.named('Thousand Arrows') &&
        !field.isGravity && defender.hasItem('Air Balloon')) {
        desc.defenderItem = defender.item;
        return result;
    }
    if (move.priority > 0 && field.hasTerrain('Psychic') && (0, util_2.isGrounded)(defender, field)) {
        desc.terrain = field.terrain;
        return result;
    }
    const weightBasedMove = move.named('Heat Crash', 'Heavy Slam', 'Low Kick', 'Grass Knot');
    if (defender.isDynamaxed && weightBasedMove) {
        return result;
    }
    desc.HPEVs = (0, util_2.getStatDescriptionText)(gen, defender, 'hp');
    const fixedDamage = (0, util_2.handleFixedDamageMoves)(attacker, move);
    if (fixedDamage) {
        if (attacker.hasAbility('Parental Bond')) {
            result.damage = [fixedDamage, fixedDamage];
            desc.attackerAbility = attacker.ability;
        }
        else {
            result.damage = fixedDamage;
        }
        return result;
    }
    if (move.named('Final Gambit')) {
        result.damage = attacker.curHP();
        return result;
    }
    if (move.named('Guardian of Alola')) {
        let zLostHP = Math.floor((defender.curHP() * 3) / 4);
        if (field.defenderSide.isProtected && attacker.item && attacker.item.includes(' Z')) {
            zLostHP = Math.ceil(zLostHP / 4 - 0.5);
        }
        result.damage = zLostHP;
        return result;
    }
    if (move.named('Nature\'s Madness')) {
        const lostHP = field.defenderSide.isProtected ? 0 : Math.floor(defender.curHP() / 2);
        result.damage = lostHP;
        return result;
    }
    if (move.named('Spectral Thief')) {
        let stat;
        for (stat in defender.boosts) {
            if (defender.boosts[stat] > 0) {
                attacker.boosts[stat] +=
                    attacker.hasAbility('Contrary') ? -defender.boosts[stat] : defender.boosts[stat];
                if (attacker.boosts[stat] > 6)
                    attacker.boosts[stat] = 6;
                if (attacker.boosts[stat] < -6)
                    attacker.boosts[stat] = -6;
                attacker.stats[stat] = (0, util_2.getModifiedStat)(attacker.rawStats[stat], attacker.boosts[stat]);
                defender.boosts[stat] = 0;
                defender.stats[stat] = defender.rawStats[stat];
            }
        }
    }
    if (move.hits > 1) {
        desc.hits = move.hits;
    }
    const turnOrder = attacker.stats.spe > defender.stats.spe ? 'first' : 'last';
    const basePower = calculateBasePowerSMSSSV(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc);
    if (basePower === 0) {
        return result;
    }
    const attack = calculateAttackSMSSSV(gen, attacker, defender, move, field, desc, isCritical);
    const defense = calculateDefenseSMSSSV(gen, attacker, defender, move, field, desc, isCritical);
    const hitsPhysical = move.overrideDefensiveStat === 'def' || move.category === 'Physical';
    const defenseStat = hitsPhysical ? 'def' : 'spd';
    const baseDamage = calculateBaseDamageSMSSSV(gen, attacker, defender, basePower, attack, defense, move, field, desc, isCritical);
    if ((attacker.hasAbility('Triage') && move.drain) ||
        (attacker.hasAbility('Gale Wings') &&
            move.hasType('Flying') &&
            attacker.curHP() === attacker.maxHP())) {
        move.priority = 1;
        desc.attackerAbility = attacker.ability;
    }
    if (hasTerrainSeed(defender) &&
        field.hasTerrain(defender.item.substring(0, defender.item.indexOf(' '))) &&
        items_1.SEED_BOOSTED_STAT[defender.item] === defenseStat) {
        desc.defenderItem = defender.item;
    }
    let preStellarStabMod = (0, util_2.getStabMod)(attacker, move, desc);
    let stabMod = (0, util_2.getStellarStabMod)(attacker, move, preStellarStabMod);
    const applyBurn = attacker.hasStatus('brn') &&
        move.category === 'Physical' &&
        !attacker.hasAbility('Guts') &&
        !move.named('Facade');
    desc.isBurned = applyBurn;
    const finalMods = calculateFinalModsSMSSSV(gen, attacker, defender, move, field, desc, isCritical, typeEffectiveness);
    let protect = false;
    if (field.defenderSide.isProtected) {
        if (attacker.isDynamaxed &&
            !(move.name === 'G-Max One Blow' || move.name === 'G-Max Rapid Flow') ||
            !attacker.isDynamaxed && (attacker.hasAbility('Unseen Fist', 'Piercing Drill') ||
                (move.isZ && attacker.item && attacker.item.includes(' Z')))) {
            protect = true;
            desc.isProtected = true;
        }
    }
    const finalMod = (0, util_2.chainMods)(finalMods, 41, 131072);
    const isSpread = field.gameType !== 'Singles' &&
        ['allAdjacent', 'allAdjacentFoes'].includes(move.target);
    let childDamage;
    if (attacker.hasAbility('Parental Bond') && move.hits === 1 && !isSpread) {
        const child = attacker.clone();
        child.ability = 'Parental Bond (Child)';
        (0, util_2.checkMultihitBoost)(gen, child, defender, move, field, desc);
        childDamage = calculateSMSSSV(gen, child, defender, move, field).damage;
        desc.attackerAbility = attacker.ability;
    }
    const damage = [];
    for (let i = 0; i < 16; i++) {
        damage[i] =
            (0, util_2.getFinalDamage)(baseDamage, i, typeEffectiveness, applyBurn, stabMod, finalMod, protect);
    }
    result.damage = childDamage ? [damage, childDamage] : damage;
    if (move.timesUsed > 1 || move.hits > 1) {
        const origDefBoost = desc.defenseBoost;
        const origAtkBoost = desc.attackBoost;
        let numAttacks = 1;
        if (move.timesUsed > 1) {
            desc.moveTurns = `over ${move.timesUsed} turns`;
            numAttacks = move.timesUsed;
        }
        else {
            numAttacks = move.hits;
        }
        let usedItems = [false, false];
        const damageMatrix = [damage];
        for (let times = 1; times < numAttacks; times++) {
            usedItems = (0, util_2.checkMultihitBoost)(gen, attacker, defender, move, field, desc, usedItems[0], usedItems[1]);
            const newAttack = calculateAttackSMSSSV(gen, attacker, defender, move, field, desc, isCritical);
            const newDefense = calculateDefenseSMSSSV(gen, attacker, defender, move, field, desc, isCritical);
            hasAteAbilityTypeChange = hasAteAbilityTypeChange &&
                attacker.hasAbility('Aerilate', 'Galvanize', 'Pixilate', 'Refrigerate', 'Normalize', 'Dragonize');
            if (move.timesUsed > 1) {
                preStellarStabMod = (0, util_2.getStabMod)(attacker, move, desc);
                typeEffectiveness = turn2typeEffectiveness;
                stabMod = (0, util_2.getStellarStabMod)(attacker, move, preStellarStabMod, times);
            }
            const newBasePower = calculateBasePowerSMSSSV(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc, times + 1);
            const newBaseDamage = calculateBaseDamageSMSSSV(gen, attacker, defender, newBasePower, newAttack, newDefense, move, field, desc, isCritical);
            const newFinalMods = calculateFinalModsSMSSSV(gen, attacker, defender, move, field, desc, isCritical, typeEffectiveness, times);
            const newFinalMod = (0, util_2.chainMods)(newFinalMods, 41, 131072);
            const damageArray = [];
            for (let i = 0; i < 16; i++) {
                const newFinalDamage = (0, util_2.getFinalDamage)(newBaseDamage, i, typeEffectiveness, applyBurn, stabMod, newFinalMod, protect);
                damageArray[i] = newFinalDamage;
            }
            damageMatrix[times] = damageArray;
        }
        result.damage = damageMatrix;
        desc.defenseBoost = origDefBoost;
        desc.attackBoost = origAtkBoost;
    }
    return result;
}
function calculateBasePowerSMSSSV(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc, hit = 1) {
    var _a;
    const turnOrder = attacker.stats.spe > defender.stats.spe ? 'first' : 'last';
    let basePower;
    switch (move.name) {
        case 'Payback':
            basePower = move.bp * (turnOrder === 'last' ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Bolt Beak':
        case 'Fishious Rend':
            basePower = move.bp * (turnOrder !== 'last' ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Pursuit':
            const switching = field.defenderSide.isSwitching === 'out';
            basePower = move.bp * (switching ? 2 : 1);
            if (switching)
                desc.isSwitching = 'out';
            desc.moveBP = basePower;
            break;
        case 'Electro Ball':
            const r = Math.floor(attacker.stats.spe / defender.stats.spe);
            basePower = r >= 4 ? 150 : r >= 3 ? 120 : r >= 2 ? 80 : r >= 1 ? 60 : 40;
            if (defender.stats.spe === 0)
                basePower = 40;
            desc.moveBP = basePower;
            break;
        case 'Gyro Ball':
            basePower = Math.min(150, Math.floor((25 * defender.stats.spe) / attacker.stats.spe) + 1);
            if (attacker.stats.spe === 0)
                basePower = 1;
            desc.moveBP = basePower;
            break;
        case 'Punishment':
            basePower = Math.min(200, 60 + 20 * (0, util_2.countBoosts)(gen, defender.boosts));
            desc.moveBP = basePower;
            break;
        case 'Low Kick':
        case 'Grass Knot':
            const w = (0, util_2.getWeight)(defender, desc, 'defender');
            basePower = w >= 200 ? 120 : w >= 100 ? 100 : w >= 50 ? 80 : w >= 25 ? 60 : w >= 10 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Hex':
        case 'Infernal Parade':
            basePower = move.bp * (defender.status || defender.hasAbility('Comatose') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Barb Barrage':
            basePower = move.bp * (defender.hasStatus('psn', 'tox') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Heavy Slam':
        case 'Heat Crash':
            const wr = (0, util_2.getWeight)(attacker, desc, 'attacker') /
                (0, util_2.getWeight)(defender, desc, 'defender');
            basePower = wr >= 5 ? 120 : wr >= 4 ? 100 : wr >= 3 ? 80 : wr >= 2 ? 60 : 40;
            desc.moveBP = basePower;
            break;
        case 'Stored Power':
        case 'Power Trip':
            basePower = 20 + 20 * (0, util_2.countBoosts)(gen, attacker.boosts);
            desc.moveBP = basePower;
            break;
        case 'Acrobatics':
            basePower = move.bp * (attacker.hasItem('Flying Gem') ||
                (!attacker.item ||
                    ((0, util_2.isQPActive)(attacker, field) && attacker.hasItem('Booster Energy'))) ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Assurance':
            basePower = move.bp * (defender.hasAbility('Parental Bond (Child)') ? 2 : 1);
            break;
        case 'Wake-Up Slap':
            basePower = move.bp * (defender.hasStatus('slp') || defender.hasAbility('Comatose') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Smelling Salts':
            basePower = move.bp * (defender.hasStatus('par') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Weather Ball':
            const isStrongWinds = field.hasWeather('Strong Winds');
            const isMegaSol = attacker.hasAbility('Mega Sol');
            basePower = move.bp * ((field.weather && !isStrongWinds) || isMegaSol ? 2 : 1);
            if (field.hasWeather('Sun', 'Harsh Sunshine', 'Rain', 'Heavy Rain') &&
                attacker.hasItem('Utility Umbrella') && !isMegaSol)
                basePower = move.bp;
            desc.moveBP = basePower;
            break;
        case 'Terrain Pulse':
            basePower = move.bp * ((0, util_2.isGrounded)(attacker, field) && field.terrain ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Rising Voltage':
            basePower = move.bp * (((0, util_2.isGrounded)(defender, field) && field.hasTerrain('Electric')) ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Psyblade':
            basePower = move.bp * (field.hasTerrain('Electric') ? 1.5 : 1);
            if (field.hasTerrain('Electric')) {
                desc.moveBP = basePower;
                desc.terrain = field.terrain;
            }
            break;
        case 'Fling':
            basePower = (0, items_1.getFlingPower)(attacker.item, gen.num);
            desc.moveBP = basePower;
            desc.attackerItem = attacker.item;
            break;
        case 'Dragon Energy':
        case 'Eruption':
        case 'Water Spout':
            basePower = Math.max(1, Math.floor((150 * attacker.curHP()) / attacker.maxHP()));
            desc.moveBP = basePower;
            break;
        case 'Flail':
        case 'Reversal':
            const p = Math.floor((48 * attacker.curHP()) / attacker.maxHP());
            basePower = p <= 1 ? 200 : p <= 4 ? 150 : p <= 9 ? 100 : p <= 16 ? 80 : p <= 32 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Natural Gift':
            if ((_a = attacker.item) === null || _a === void 0 ? void 0 : _a.endsWith('Berry')) {
                const gift = (0, items_1.getNaturalGift)(gen, attacker.item);
                basePower = gift.p;
                desc.attackerItem = attacker.item;
                desc.moveBP = move.bp;
            }
            else {
                basePower = move.bp;
            }
            break;
        case 'Nature Power':
            move.category = 'Special';
            move.secondaries = true;
            if (attacker.hasAbility('Prankster') && defender.types.includes('Dark')) {
                basePower = 0;
                desc.moveName = 'Nature Power';
                desc.attackerAbility = 'Prankster';
                break;
            }
            switch (field.terrain) {
                case 'Electric':
                    basePower = 90;
                    desc.moveName = 'Thunderbolt';
                    break;
                case 'Grassy':
                    basePower = 90;
                    desc.moveName = 'Energy Ball';
                    break;
                case 'Misty':
                    basePower = 95;
                    desc.moveName = 'Moonblast';
                    break;
                case 'Psychic':
                    if (attacker.hasAbility('Prankster') && (0, util_2.isGrounded)(defender, field)) {
                        basePower = 0;
                        desc.attackerAbility = 'Prankster';
                    }
                    else {
                        basePower = 90;
                        desc.moveName = 'Psychic';
                    }
                    break;
                default:
                    basePower = 80;
                    desc.moveName = 'Tri Attack';
            }
            break;
        case 'Water Shuriken':
            basePower = attacker.named('Greninja-Ash') && attacker.hasAbility('Battle Bond') ? 20 : 15;
            desc.moveBP = basePower;
            break;
        case 'Triple Axel':
            basePower = hit * 20;
            desc.moveBP = move.hits === 2 ? 60 : move.hits === 3 ? 120 : 20;
            break;
        case 'Triple Kick':
            basePower = hit * 10;
            desc.moveBP = move.hits === 2 ? 30 : move.hits === 3 ? 60 : 10;
            break;
        case 'Crush Grip':
        case 'Wring Out':
            basePower = 100 * Math.floor((defender.curHP() * 4096) / defender.maxHP());
            basePower = Math.floor(Math.floor((120 * basePower + 2048 - 1) / 4096) / 100) || 1;
            desc.moveBP = basePower;
            break;
        case 'Hard Press':
            basePower = 100 * Math.floor((defender.curHP() * 4096) / defender.maxHP());
            basePower = Math.floor(Math.floor((100 * basePower + 2048 - 1) / 4096) / 100) || 1;
            desc.moveBP = basePower;
            break;
        case 'Tera Blast':
            basePower = attacker.teraType === 'Stellar' ? 100 : 80;
            desc.moveBP = basePower;
            break;
        default:
            basePower = move.bp;
    }
    if (basePower === 0) {
        return 0;
    }
    if (move.named('Breakneck Blitz', 'Bloom Doom', 'Inferno Overdrive', 'Hydro Vortex', 'Gigavolt Havoc', 'Subzero Slammer', 'Supersonic Skystrike', 'Savage Spin-Out', 'Acid Downpour', 'Tectonic Rage', 'Continental Crush', 'All-Out Pummeling', 'Shattered Psyche', 'Never-Ending Nightmare', 'Devastating Drake', 'Black Hole Eclipse', 'Corkscrew Crash', 'Twinkle Tackle') || move.isMax) {
        desc.moveBP = move.bp;
    }
    const bpMods = calculateBPModsSMSSSV(gen, attacker, defender, move, field, desc, basePower, hasAteAbilityTypeChange, turnOrder, hit);
    basePower = (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((basePower * (0, util_2.chainMods)(bpMods, 41, 2097152)) / 4096)));
    if (attacker.teraType &&
        ((move.type === attacker.teraType && attacker.hasType(attacker.teraType)) ||
            (attacker.teraType === 'Stellar' && move.isStellarFirstUse)) &&
        move.hits === 1 && !move.multiaccuracy &&
        move.priority <= 0 && move.bp > 0 &&
        !move.named('Dragon Energy', 'Eruption', 'Water Spout') &&
        basePower < 60 && gen.num >= 9) {
        basePower = 60;
        desc.moveBP = 60;
    }
    return basePower;
}
function calculateBPModsSMSSSV(gen, attacker, defender, move, field, desc, basePower, hasAteAbilityTypeChange, turnOrder, hit) {
    const bpMods = [];
    const defenderItem = (defender.item && defender.item !== '')
        ? defender.item : defender.disabledItem;
    let resistedKnockOffDamage = (!defenderItem || ((0, util_2.isQPActive)(defender, field) && defenderItem === 'Booster Energy')) ||
        (defender.named('Dialga-Origin') && defenderItem === 'Adamant Crystal') ||
        (defender.named('Palkia-Origin') && defenderItem === 'Lustrous Globe') ||
        (defender.name.includes('Giratina-Origin') && defenderItem.includes('Griseous')) ||
        (defender.name.includes('Arceus') && defenderItem.includes('Plate')) ||
        (defender.name.includes('Genesect') && defenderItem.includes('Drive')) ||
        (defender.named('Groudon', 'Groudon-Primal') && defenderItem === 'Red Orb') ||
        (defender.named('Kyogre', 'Kyogre-Primal') && defenderItem === 'Blue Orb') ||
        (defender.name.includes('Silvally') && defenderItem.includes('Memory')) ||
        defenderItem.includes(' Z') ||
        (defender.name.includes('Zacian') && defenderItem === 'Rusted Sword') ||
        (defender.name.includes('Zamazenta') && defenderItem === 'Rusted Shield') ||
        (defender.name.includes('Ogerpon-Cornerstone') && defenderItem === 'Cornerstone Mask') ||
        (defender.name.includes('Ogerpon-Hearthflame') && defenderItem === 'Hearthflame Mask') ||
        (defender.name.includes('Ogerpon-Wellspring') && defenderItem === 'Wellspring Mask') ||
        (defender.named('Venomicon-Epilogue') && defenderItem === 'Vile Vial');
    if (!resistedKnockOffDamage && defenderItem) {
        const item = gen.items.get((0, util_1.toID)(defenderItem));
        resistedKnockOffDamage = !!((item === null || item === void 0 ? void 0 : item.megaStone) &&
            (item.megaStone[defender.name] || Object.values(item.megaStone).includes(defender.name)));
    }
    if (!resistedKnockOffDamage && hit > 1 && !defender.hasAbility('Sticky Hold')) {
        resistedKnockOffDamage = true;
    }
    if ((move.named('Facade') && attacker.hasStatus('brn', 'par', 'psn', 'tox')) ||
        (move.named('Brine') && defender.curHP() <= defender.maxHP() / 2) ||
        (move.named('Venoshock') && defender.hasStatus('psn', 'tox')) ||
        (move.named('Lash Out') && ((0, util_2.countBoosts)(gen, attacker.boosts) < 0))) {
        bpMods.push(8192);
        desc.moveBP = basePower * 2;
    }
    else if (move.named('Expanding Force') && (0, util_2.isGrounded)(attacker, field) && field.hasTerrain('Psychic')) {
        move.target = 'allAdjacentFoes';
        bpMods.push(6144);
        desc.moveBP = basePower * 1.5;
    }
    else if ((move.named('Knock Off') && !resistedKnockOffDamage) ||
        (move.named('Misty Explosion') && (0, util_2.isGrounded)(attacker, field) && field.hasTerrain('Misty')) ||
        (move.named('Grav Apple') && field.isGravity)) {
        bpMods.push(6144);
        desc.moveBP = basePower * 1.5;
    }
    else if (move.named('Solar Beam', 'Solar Blade') &&
        field.hasWeather('Rain', 'Heavy Rain', 'Sand', 'Hail', 'Snow')) {
        bpMods.push(2048);
        desc.moveBP = basePower / 2;
        desc.weather = field.weather;
    }
    else if (move.named('Collision Course', 'Electro Drift')) {
        const isGhostRevealed = attacker.hasAbility('Scrappy') || attacker.hasAbility('Mind\'s Eye') ||
            field.defenderSide.isForesight;
        const isRingTarget = defender.hasItem('Ring Target') && !defender.hasAbility('Klutz');
        const types = defender.teraType && defender.teraType !== 'Stellar'
            ? [defender.teraType] : defender.types;
        const type1Effectiveness = (0, util_2.getMoveEffectiveness)(gen, move, types[0], isGhostRevealed, field.isGravity, isRingTarget);
        const type2Effectiveness = types[1] ? (0, util_2.getMoveEffectiveness)(gen, move, types[1], isGhostRevealed, field.isGravity, isRingTarget) : 1;
        if (type1Effectiveness * type2Effectiveness >= 2) {
            bpMods.push(5461);
            desc.moveBP = basePower * (5461 / 4096);
        }
    }
    if (field.attackerSide.isHelpingHand) {
        bpMods.push(6144);
        desc.isHelpingHand = true;
    }
    const terrainMultiplier = gen.num > 7 ? 5325 : 6144;
    if ((0, util_2.isGrounded)(attacker, field)) {
        if ((field.hasTerrain('Electric') && move.hasType('Electric')) ||
            (field.hasTerrain('Grassy') && move.hasType('Grass')) ||
            (field.hasTerrain('Psychic') && move.hasType('Psychic'))) {
            bpMods.push(terrainMultiplier);
            desc.terrain = field.terrain;
        }
    }
    if ((0, util_2.isGrounded)(defender, field)) {
        if ((field.hasTerrain('Misty') && move.hasType('Dragon')) ||
            (field.hasTerrain('Grassy') && move.named('Bulldoze', 'Earthquake'))) {
            bpMods.push(2048);
            desc.terrain = field.terrain;
        }
    }
    if ((attacker.hasAbility('Technician') && basePower <= 60) ||
        (attacker.hasAbility('Flare Boost') &&
            attacker.hasStatus('brn') && move.category === 'Special') ||
        (attacker.hasAbility('Toxic Boost') &&
            attacker.hasStatus('psn', 'tox') && move.category === 'Physical') ||
        (attacker.hasAbility('Mega Launcher') && move.flags.pulse) ||
        (attacker.hasAbility('Strong Jaw') && move.flags.bite) ||
        (attacker.hasAbility('Steely Spirit') && move.hasType('Steel')) ||
        (attacker.hasAbility('Sharpness') && move.flags.slicing)) {
        bpMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    if (field.attackerSide.isCharge && move.hasType('Electric')) {
        bpMods.push(8192);
        desc.isCharge = true;
    }
    const aura = `${move.type} Aura`;
    const isAttackerAura = attacker.hasAbility(aura);
    const isDefenderAura = defender.hasAbility(aura);
    const isUserAuraBreak = attacker.hasAbility('Aura Break') || defender.hasAbility('Aura Break');
    const isFieldAuraBreak = field.isAuraBreak;
    const isFieldFairyAura = field.isFairyAura && move.type === 'Fairy';
    const isFieldDarkAura = field.isDarkAura && move.type === 'Dark';
    const auraActive = isAttackerAura || isDefenderAura || isFieldFairyAura || isFieldDarkAura;
    const auraBreak = isFieldAuraBreak || isUserAuraBreak;
    if (auraActive) {
        if (auraBreak) {
            bpMods.push(3072);
            desc.attackerAbility = attacker.ability;
            desc.defenderAbility = defender.ability;
        }
        else {
            bpMods.push(5448);
            if (isAttackerAura)
                desc.attackerAbility = attacker.ability;
            if (isDefenderAura)
                desc.defenderAbility = defender.ability;
        }
    }
    if ((attacker.hasAbility('Sheer Force') &&
        (move.secondaries || move.named('Electro Shot', 'Order Up')) && !move.isMax) ||
        (attacker.hasAbility('Sand Force') &&
            field.hasWeather('Sand') && move.hasType('Rock', 'Ground', 'Steel')) ||
        (attacker.hasAbility('Analytic') &&
            (turnOrder !== 'first' || field.defenderSide.isSwitching === 'out' || attacker.abilityOn)) ||
        (attacker.hasAbility('Tough Claws') && move.flags.contact) ||
        (attacker.hasAbility('Punk Rock') && move.flags.sound)) {
        bpMods.push(5325);
        desc.attackerAbility = attacker.ability;
    }
    if (field.attackerSide.isBattery && move.category === 'Special') {
        bpMods.push(5325);
        desc.isBattery = true;
    }
    if (field.attackerSide.isPowerSpot) {
        bpMods.push(5325);
        desc.isPowerSpot = true;
    }
    if (attacker.hasAbility('Rivalry') && ![attacker.gender, defender.gender].includes('N')) {
        if (attacker.gender === defender.gender) {
            bpMods.push(5120);
            desc.rivalry = 'buffed';
        }
        else {
            bpMods.push(3072);
            desc.rivalry = 'nerfed';
        }
        desc.attackerAbility = attacker.ability;
    }
    if (!move.isMax && hasAteAbilityTypeChange) {
        bpMods.push(4915);
    }
    if ((attacker.hasAbility('Reckless') && (move.recoil || move.hasCrashDamage)) ||
        (attacker.hasAbility('Iron Fist') && move.flags.punch)) {
        bpMods.push(4915);
        desc.attackerAbility = attacker.ability;
    }
    if (gen.num <= 8 && defender.hasAbility('Heatproof') && move.hasType('Fire')) {
        bpMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Dry Skin') && move.hasType('Fire')) {
        bpMods.push(5120);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasAbility('Supreme Overlord') && attacker.alliesFainted) {
        const powMod = [4096, 4506, 4915, 5325, 5734, 6144];
        bpMods.push(powMod[Math.min(5, attacker.alliesFainted)]);
        desc.attackerAbility = attacker.ability;
        desc.alliesFainted = attacker.alliesFainted;
    }
    if (attacker.hasItem(`${move.type} Gem`)) {
        bpMods.push(5325);
        desc.attackerItem = attacker.item;
    }
    else if ((((attacker.hasItem('Adamant Crystal') && attacker.named('Dialga-Origin')) ||
        (attacker.hasItem('Adamant Orb') && attacker.named('Dialga'))) &&
        move.hasType('Steel', 'Dragon')) ||
        (((attacker.hasItem('Lustrous Orb') &&
            attacker.named('Palkia')) ||
            (attacker.hasItem('Lustrous Globe') && attacker.named('Palkia-Origin'))) &&
            move.hasType('Water', 'Dragon')) ||
        (((attacker.hasItem('Griseous Orb') || attacker.hasItem('Griseous Core')) &&
            (attacker.named('Giratina-Origin') || attacker.named('Giratina'))) &&
            move.hasType('Ghost', 'Dragon')) ||
        (attacker.hasItem('Vile Vial') &&
            attacker.named('Venomicon-Epilogue') &&
            move.hasType('Poison', 'Flying')) ||
        (attacker.hasItem('Soul Dew') &&
            attacker.named('Latios', 'Latias', 'Latios-Mega', 'Latias-Mega') &&
            move.hasType('Psychic', 'Dragon')) ||
        attacker.item && move.hasType((0, items_1.getItemBoostType)(attacker.item)) ||
        (attacker.name.includes('Ogerpon-Cornerstone') && attacker.hasItem('Cornerstone Mask')) ||
        (attacker.name.includes('Ogerpon-Hearthflame') && attacker.hasItem('Hearthflame Mask')) ||
        (attacker.name.includes('Ogerpon-Wellspring') && attacker.hasItem('Wellspring Mask'))) {
        bpMods.push(4915);
        desc.attackerItem = attacker.item;
    }
    else if ((attacker.hasItem('Muscle Band') && move.category === 'Physical') ||
        (attacker.hasItem('Wise Glasses') && move.category === 'Special')) {
        bpMods.push(4505);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem('Punching Glove') && move.flags.punch) {
        bpMods.push(4506);
    }
    return bpMods;
}
function calculateAttackSMSSSV(gen, attacker, defender, move, field, desc, isCritical = false) {
    let attack;
    const attackSource = move.named('Foul Play') ? defender : attacker;
    const attackStat = move.named('Body Press')
        ? (field.isWonderRoom ? 'spd' : 'def')
        : (move.category === 'Special' ? 'spa' : 'atk');
    desc.attackEVs =
        move.named('Foul Play')
            ? (0, util_2.getStatDescriptionText)(gen, attackSource, attackStat, field.defenderSide.isPowerTrick)
            : (0, util_2.getStatDescriptionText)(gen, attackSource, attackStat, field.attackerSide.isPowerTrick, field.isWonderRoom);
    if (field.attackerSide.isPowerTrick) {
        if ((move.category === 'Physical' && !move.named('Foul Play')) || move.named('Body Press')) {
            desc.isPowerTrickAttacker = true;
        }
    }
    const boosts = attackSource.boosts[attackStat];
    if (boosts === 0 || (isCritical && boosts < 0)) {
        attack = attackSource.rawStats[attackStat];
    }
    else if (defender.hasAbility('Unaware')) {
        attack = attackSource.rawStats[attackStat];
        desc.defenderAbility = defender.ability;
    }
    else {
        attack = (0, util_2.getModifiedStat)(attackSource.rawStats[attackStat], boosts);
        desc.attackBoost = boosts;
    }
    if (attacker.hasAbility('Hustle') && move.category === 'Physical') {
        attack = (0, util_2.pokeRound)((attack * 3) / 2);
        desc.attackerAbility = attacker.ability;
    }
    const atMods = calculateAtModsSMSSSV(gen, attacker, defender, move, field, desc);
    attack = (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((attack * (0, util_2.chainMods)(atMods, 410, 131072)) / 4096)));
    return attack;
}
function calculateAtModsSMSSSV(gen, attacker, defender, move, field, desc) {
    const atMods = [];
    if ((attacker.hasAbility('Slow Start') && attacker.abilityOn &&
        (move.category === 'Physical' || (move.category === 'Special' && move.isZ))) ||
        (attacker.hasAbility('Defeatist') && attacker.curHP() <= attacker.maxHP() / 2)) {
        atMods.push(2048);
        desc.attackerAbility = attacker.ability;
    }
    else if ((attacker.hasAbility('Solar Power') &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        move.category === 'Special') ||
        (attacker.named('Cherrim') &&
            attacker.hasAbility('Flower Gift') &&
            field.hasWeather('Sun', 'Harsh Sunshine') &&
            move.category === 'Physical')) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
        desc.weather = field.weather;
    }
    else if ((attacker.hasAbility('Gorilla Tactics') && move.category === 'Physical' &&
        !attacker.isDynamaxed)) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if ((attacker.hasAbility('Guts') && attacker.status && move.category === 'Physical') ||
        (attacker.curHP() <= attacker.maxHP() / 3 &&
            ((attacker.hasAbility('Overgrow') && move.hasType('Grass')) ||
                (attacker.hasAbility('Blaze') && move.hasType('Fire')) ||
                (attacker.hasAbility('Torrent') && move.hasType('Water')) ||
                (attacker.hasAbility('Swarm') && move.hasType('Bug')))) ||
        (move.category === 'Special' && attacker.abilityOn && attacker.hasAbility('Plus', 'Minus'))) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Flash Fire') && attacker.abilityOn && move.hasType('Fire')) {
        atMods.push(6144);
        desc.attackerAbility = 'Flash Fire';
    }
    else if ((attacker.hasAbility('Steelworker') && move.hasType('Steel')) ||
        (attacker.hasAbility('Dragon\'s Maw') && move.hasType('Dragon')) ||
        (attacker.hasAbility('Rocky Payload') && move.hasType('Rock')) ||
        (attacker.hasAbility('Fire Mane') && move.hasType('Fire'))) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Transistor') && move.hasType('Electric')) {
        atMods.push(gen.num >= 9 ? 5325 : 6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Stakeout') && attacker.abilityOn) {
        atMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    else if ((attacker.hasAbility('Water Bubble') && move.hasType('Water')) ||
        (attacker.hasAbility('Huge Power', 'Pure Power') && move.category === 'Physical')) {
        atMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    if (field.attackerSide.isFlowerGift &&
        !attacker.hasAbility('Flower Gift') &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        move.category === 'Physical') {
        atMods.push(6144);
        desc.weather = field.weather;
        desc.isFlowerGiftAttacker = true;
    }
    if (field.attackerSide.isSteelySpirit &&
        move.hasType('Steel')) {
        atMods.push(6144);
        desc.isSteelySpiritAttacker = true;
    }
    if ((defender.hasAbility('Thick Fat') && move.hasType('Fire', 'Ice')) ||
        (defender.hasAbility('Water Bubble') && move.hasType('Fire')) ||
        (defender.hasAbility('Purifying Salt') && move.hasType('Ghost'))) {
        atMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    if (gen.num >= 9 && defender.hasAbility('Heatproof') && move.hasType('Fire')) {
        atMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    const isTabletsOfRuinActive = (defender.hasAbility('Tablets of Ruin') || field.isTabletsOfRuin) &&
        !attacker.hasAbility('Tablets of Ruin');
    const isVesselOfRuinActive = (defender.hasAbility('Vessel of Ruin') || field.isVesselOfRuin) &&
        !attacker.hasAbility('Vessel of Ruin');
    if ((isTabletsOfRuinActive && move.category === 'Physical') ||
        (isVesselOfRuinActive && move.category === 'Special')) {
        if (defender.hasAbility('Tablets of Ruin') || defender.hasAbility('Vessel of Ruin')) {
            desc.defenderAbility = defender.ability;
        }
        else {
            desc[move.category === 'Special' ? 'isVesselOfRuin' : 'isTabletsOfRuin'] = true;
        }
        atMods.push(3072);
    }
    if ((0, util_2.isQPActive)(attacker, field)) {
        if ((move.category === 'Physical' && (0, util_2.getQPBoostedStat)(attacker) === 'atk') ||
            (move.category === 'Special' && (0, util_2.getQPBoostedStat)(attacker) === 'spa')) {
            atMods.push(5325);
            desc.attackerAbility = attacker.ability;
        }
    }
    if ((attacker.hasAbility('Hadron Engine') && move.category === 'Special' &&
        field.hasTerrain('Electric')) ||
        (attacker.hasAbility('Orichalcum Pulse') && move.category === 'Physical' &&
            field.hasWeather('Sun', 'Harsh Sunshine') && !attacker.hasItem('Utility Umbrella'))) {
        atMods.push(5461);
        desc.attackerAbility = attacker.ability;
    }
    if ((attacker.hasItem('Thick Club') &&
        attacker.named('Cubone', 'Marowak', 'Marowak-Alola', 'Marowak-Alola-Totem') &&
        move.category === 'Physical') ||
        (attacker.hasItem('Deep Sea Tooth') &&
            attacker.named('Clamperl') &&
            move.category === 'Special') ||
        (attacker.hasItem('Light Ball') && attacker.name.includes('Pikachu') && !move.isZ)) {
        atMods.push(8192);
        desc.attackerItem = attacker.item;
    }
    else if (!move.isZ && !move.isMax &&
        ((attacker.hasItem('Choice Band') && move.category === 'Physical') ||
            (attacker.hasItem('Choice Specs') && move.category === 'Special'))) {
        atMods.push(6144);
        desc.attackerItem = attacker.item;
    }
    return atMods;
}
function calculateDefenseSMSSSV(gen, attacker, defender, move, field, desc, isCritical = false) {
    let defense;
    const hitsPhysical = move.overrideDefensiveStat === 'def' || move.category === 'Physical';
    const defenseStat = hitsPhysical ? 'def' : 'spd';
    desc.defenseEVs = (0, util_2.getStatDescriptionText)(gen, defender, defenseStat, field.defenderSide.isPowerTrick, field.isWonderRoom);
    if (field.defenderSide.isPowerTrick && (field.isWonderRoom !== hitsPhysical)) {
        desc.isPowerTrickDefender = true;
    }
    const boosts = defender.boosts[defenseStat];
    if (boosts === 0 ||
        (isCritical && boosts > 0) ||
        move.ignoreDefensive) {
        defense = defender.rawStats[defenseStat];
    }
    else if (attacker.hasAbility('Unaware') || move.name === 'Nihil Light') {
        defense = defender.rawStats[defenseStat];
        desc.attackerAbility = attacker.ability;
    }
    else {
        defense = (0, util_2.getModifiedStat)(defender.rawStats[defenseStat], boosts);
        desc.defenseBoost = boosts;
    }
    if (field.hasWeather('Sand') && defender.hasType('Rock') && !hitsPhysical) {
        defense = (0, util_2.pokeRound)((defense * 3) / 2);
        desc.weather = field.weather;
    }
    if (field.hasWeather('Snow') && defender.hasType('Ice') && hitsPhysical) {
        defense = (0, util_2.pokeRound)((defense * 3) / 2);
        desc.weather = field.weather;
    }
    const dfMods = calculateDfModsSMSSSV(gen, attacker, defender, move, field, desc, isCritical, hitsPhysical);
    return (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((defense * (0, util_2.chainMods)(dfMods, 410, 131072)) / 4096)));
}
function calculateDfModsSMSSSV(gen, attacker, defender, move, field, desc, isCritical = false, hitsPhysical = false) {
    var _a;
    const dfMods = [];
    if (defender.hasAbility('Marvel Scale') && defender.status && hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.named('Cherrim') &&
        defender.hasAbility('Flower Gift') &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        !hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
        desc.weather = field.weather;
    }
    else if (field.defenderSide.isFlowerGift &&
        field.hasWeather('Sun', 'Harsh Sunshine') &&
        !hitsPhysical) {
        dfMods.push(6144);
        desc.weather = field.weather;
        desc.isFlowerGiftDefender = true;
    }
    else if (defender.hasAbility('Grass Pelt') &&
        field.hasTerrain('Grassy') &&
        hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Fur Coat') && hitsPhysical) {
        dfMods.push(8192);
        desc.defenderAbility = defender.ability;
    }
    const isSwordOfRuinActive = (attacker.hasAbility('Sword of Ruin') || field.isSwordOfRuin) &&
        !defender.hasAbility('Sword of Ruin');
    const isBeadsOfRuinActive = (attacker.hasAbility('Beads of Ruin') || field.isBeadsOfRuin) &&
        !defender.hasAbility('Beads of Ruin');
    if ((isSwordOfRuinActive && hitsPhysical) ||
        (isBeadsOfRuinActive && !hitsPhysical)) {
        if (attacker.hasAbility('Sword of Ruin') || attacker.hasAbility('Beads of Ruin')) {
            desc.attackerAbility = attacker.ability;
        }
        else {
            desc[hitsPhysical ? 'isSwordOfRuin' : 'isBeadsOfRuin'] = true;
        }
        dfMods.push(3072);
    }
    if ((0, util_2.isQPActive)(defender, field)) {
        if ((hitsPhysical && (0, util_2.getQPBoostedStat)(defender) === 'def') ||
            (!hitsPhysical && (0, util_2.getQPBoostedStat)(defender) === 'spd')) {
            desc.defenderAbility = defender.ability;
            dfMods.push(5324);
        }
    }
    if ((defender.hasItem('Eviolite') &&
        ((_a = gen.species.get((0, util_1.toID)(defender.name))) === null || _a === void 0 ? void 0 : _a.nfe)) ||
        (!hitsPhysical && defender.hasItem('Assault Vest'))) {
        dfMods.push(6144);
        desc.defenderItem = defender.item;
    }
    else if ((defender.hasItem('Metal Powder') && defender.named('Ditto') && hitsPhysical) ||
        (defender.hasItem('Deep Sea Scale') && defender.named('Clamperl') && !hitsPhysical)) {
        dfMods.push(8192);
        desc.defenderItem = defender.item;
    }
    return dfMods;
}
function calculateBaseDamageSMSSSV(gen, attacker, defender, basePower, attack, defense, move, field, desc, isCritical = false) {
    let baseDamage = (0, util_2.getBaseDamage)(attacker.level, basePower, attack, defense);
    const isSpread = field.gameType !== 'Singles' &&
        ['allAdjacent', 'allAdjacentFoes'].includes(move.target);
    if (isSpread) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 3072) / 4096);
    }
    if (attacker.hasAbility('Parental Bond (Child)')) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 1024) / 4096);
    }
    const isMegaSol = attacker.hasAbility('Mega Sol');
    if ((field.hasWeather('Sun') || isMegaSol) &&
        move.named('Hydro Steam') &&
        !attacker.hasItem('Utility Umbrella')) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 6144) / 4096);
        isMegaSol ? desc.attackerAbility = attacker.ability : desc.weather = field.weather;
    }
    else if (!defender.hasItem('Utility Umbrella')) {
        if (((field.hasWeather('Sun', 'Harsh Sunshine') || isMegaSol) && move.hasType('Fire')) ||
            ((field.hasWeather('Rain', 'Heavy Rain') && !isMegaSol) && move.hasType('Water'))) {
            baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 6144) / 4096);
            isMegaSol ? desc.attackerAbility = attacker.ability : desc.weather = field.weather;
        }
        else if (((field.hasWeather('Sun') || isMegaSol) && move.hasType('Water')) ||
            (field.hasWeather('Rain') && move.hasType('Fire'))) {
            baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 2048) / 4096);
            isMegaSol ? desc.attackerAbility = attacker.ability : desc.weather = field.weather;
        }
    }
    if (isCritical) {
        baseDamage = Math.floor((0, util_2.OF32)(baseDamage * 1.5));
        desc.isCritical = isCritical;
    }
    return baseDamage;
}
function calculateFinalModsSMSSSV(gen, attacker, defender, move, field, desc, isCritical = false, typeEffectiveness, hitCount = 0) {
    const finalMods = [];
    if (field.defenderSide.isReflect && move.category === 'Physical' &&
        !isCritical && !field.defenderSide.isAuroraVeil) {
        finalMods.push(field.gameType !== 'Singles' ? 2732 : 2048);
        desc.isReflect = true;
    }
    else if (field.defenderSide.isLightScreen && move.category === 'Special' &&
        !isCritical && !field.defenderSide.isAuroraVeil) {
        finalMods.push(field.gameType !== 'Singles' ? 2732 : 2048);
        desc.isLightScreen = true;
    }
    if (field.defenderSide.isAuroraVeil && !isCritical) {
        finalMods.push(field.gameType !== 'Singles' ? 2732 : 2048);
        desc.isAuroraVeil = true;
    }
    if (attacker.hasAbility('Neuroforce') && typeEffectiveness > 1) {
        finalMods.push(5120);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Sniper') && isCritical) {
        finalMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Tinted Lens') && typeEffectiveness < 1) {
        finalMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    if (defender.isDynamaxed && move.named('Dynamax Cannon', 'Behemoth Blade', 'Behemoth Bash')) {
        finalMods.push(8192);
    }
    if (defender.hasAbility('Multiscale', 'Shadow Shield') &&
        defender.curHP() === defender.maxHP() &&
        hitCount === 0 &&
        (!field.defenderSide.isSR && (!field.defenderSide.spikes || defender.hasType('Flying')) ||
            defender.hasItem('Heavy-Duty Boots')) && !attacker.hasAbility('Parental Bond (Child)')) {
        finalMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    const halveContactMoveDmg = defender.hasAbility('Fluffy') || defender.hasAbility('Aura Guard');
    if (halveContactMoveDmg && move.flags.contact && !attacker.hasAbility('Long Reach')) {
        finalMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    else if ((defender.hasAbility('Punk Rock') && move.flags.sound) ||
        (defender.hasAbility('Ice Scales') && move.category === 'Special')) {
        finalMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    if (defender.hasAbility('Solid Rock', 'Filter', 'Prism Armor') && typeEffectiveness > 1) {
        finalMods.push(3072);
        desc.defenderAbility = defender.ability;
    }
    if (field.defenderSide.isFriendGuard) {
        finalMods.push(3072);
        desc.isFriendGuard = true;
    }
    if (defender.hasAbility('Fluffy') && move.hasType('Fire')) {
        finalMods.push(8192);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasItem('Expert Belt') && typeEffectiveness > 1 && !move.isZ) {
        finalMods.push(4915);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem('Life Orb')) {
        finalMods.push(5324);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem('Metronome') && move.timesUsedWithMetronome >= 1) {
        const timesUsedWithMetronome = Math.floor(move.timesUsedWithMetronome);
        if (timesUsedWithMetronome <= 4) {
            finalMods.push(4096 + timesUsedWithMetronome * 819);
        }
        else {
            finalMods.push(8192);
        }
        desc.attackerItem = attacker.item;
    }
    if (move.hasType((0, items_1.getBerryResistType)(defender.item)) &&
        (typeEffectiveness > 1 || move.hasType('Normal')) &&
        hitCount === 0 &&
        !attacker.hasAbility('Unnerve', 'As One (Glastrier)', 'As One (Spectrier)')) {
        if (defender.hasAbility('Ripen')) {
            finalMods.push(1024);
        }
        else {
            finalMods.push(2048);
        }
        desc.defenderItem = defender.item;
    }
    return finalMods;
}
function hasTerrainSeed(pokemon) {
    return pokemon.hasItem('Electric Seed', 'Misty Seed', 'Grassy Seed', 'Psychic Seed');
}
//# sourceMappingURL=gen789.js.map
};
modules["mechanics/champions"]=function(require,module,exports){
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateChampions = calculateChampions;
exports.calculateBasePowerChampions = calculateBasePowerChampions;
exports.calculateBPModsChampions = calculateBPModsChampions;
exports.calculateAttackChampions = calculateAttackChampions;
exports.calculateAtModsChampions = calculateAtModsChampions;
exports.calculateDefenseChampions = calculateDefenseChampions;
exports.calculateDfModsChampions = calculateDfModsChampions;
exports.calculateFinalModsChampions = calculateFinalModsChampions;
const util_1 = require("../util");
const items_1 = require("../items");
const result_1 = require("../result");
const util_2 = require("./util");
function calculateChampions(gen, attacker, defender, move, field) {
    (0, util_2.checkAirLock)(attacker, field);
    (0, util_2.checkAirLock)(defender, field);
    (0, util_2.checkForecast)(attacker, field.weather);
    (0, util_2.checkForecast)(defender, field.weather);
    (0, util_2.checkItem)(attacker, field.isMagicRoom);
    (0, util_2.checkItem)(defender, field.isMagicRoom);
    (0, util_2.checkRawStatChanges)(attacker, field.attackerSide.isPowerTrick, field.isWonderRoom);
    (0, util_2.checkRawStatChanges)(defender, field.defenderSide.isPowerTrick, field.isWonderRoom);
    (0, util_2.checkSeedBoost)(attacker, field);
    (0, util_2.checkSeedBoost)(defender, field);
    (0, util_2.checkEntryBoostAbilities)(attacker, gen);
    (0, util_2.checkEntryBoostAbilities)(defender, gen);
    (0, util_2.computeFinalStats)(gen, attacker, defender, field, 'def', 'spd', 'spe');
    (0, util_2.checkIntimidate)(gen, attacker, defender);
    (0, util_2.checkIntimidate)(gen, defender, attacker);
    (0, util_2.checkDownload)(attacker, defender, field.isWonderRoom);
    (0, util_2.checkDownload)(defender, attacker, field.isWonderRoom);
    if (move.named('Meteor Beam', 'Electro Shot')) {
        attacker.boosts.spa += attacker.hasAbility('Contrary') ? -1 : 1;
        attacker.boosts.spa = Math.min(6, Math.max(-6, attacker.boosts.spa));
    }
    (0, util_2.computeFinalStats)(gen, attacker, defender, field, 'atk', 'spa');
    (0, util_2.checkInfiltrator)(attacker, field.defenderSide);
    (0, util_2.checkInfiltrator)(defender, field.attackerSide);
    const desc = {
        attackerName: attacker.name,
        moveName: move.name,
        defenderName: defender.name,
        isWonderRoom: field.isWonderRoom,
    };
    const result = new result_1.Result(gen, attacker, defender, move, field, 0, desc);
    if (move.category === 'Status') {
        return result;
    }
    if (move.named('Shell Side Arm') &&
        (0, util_2.getShellSideArmCategory)(attacker, defender, field.isWonderRoom) === 'Physical') {
        move.category = 'Physical';
        move.flags.contact = 1;
    }
    const breaksProtect = move.breaksProtect ||
        (attacker.hasAbility('Unseen Fist', 'Piercing Drill') && move.flags.contact);
    if (field.defenderSide.isProtected && !breaksProtect) {
        desc.isProtected = true;
        return result;
    }
    if (move.name === 'Pain Split') {
        const average = Math.floor((attacker.curHP() + defender.curHP()) / 2);
        const damage = Math.max(0, defender.curHP() - average);
        result.damage = damage;
        return result;
    }
    const defenderAbilityIgnored = defender.hasAbility('Aura Guard', 'Armor Tail', 'Aroma Veil', 'Battle Armor', 'Big Pecks', 'Bulletproof', 'Clear Body', 'Contrary', 'Damp', 'Disguise', 'Dry Skin', 'Earth Eater', 'Eelevate', 'Filter', 'Flash Fire', 'Flower Veil', 'Fluffy', 'Friend Guard', 'Fur Coat', 'Grass Pelt', 'Guard Dog', 'Heatproof', 'Heavy Metal', 'Hyper Cutter', 'Illuminate', 'Immunity', 'Inner Focus', 'Insomnia', 'Keen Eye', 'Leaf Guard', 'Levitate', 'Light Metal', 'Lightning Rod', 'Limber', 'Magic Bounce', 'Magma Armor', 'Marvel Scale', 'Mirror Armor', 'Motor Drive', 'Multiscale', 'Oblivious', 'Overcoat', 'Own Tempo', 'Punk Rock', 'Purifying Salt', 'Queenly Majesty', 'Sand Veil', 'Sap Sipper', 'Shell Armor', 'Shield Dust', 'Snow Cloak', 'Solid Rock', 'Soundproof', 'Sticky Hold', 'Storm Drain', 'Sturdy', 'Sweet Veil', 'Tangled Feet', 'Telepathy', 'Thermal Exchange', 'Thick Fat', 'Unaware', 'Vital Spirit', 'Volt Absorb', 'Water Absorb', 'Water Bubble', 'Water Veil', 'White Smoke');
    const attackerIgnoresAbility = attacker.hasAbility('Mold Breaker');
    if (defenderAbilityIgnored && attackerIgnoresAbility) {
        if (attackerIgnoresAbility)
            desc.attackerAbility = attacker.ability;
        defender.ability = '';
    }
    const isCritical = !defender.hasAbility('Shell Armor', 'Battle Armor') &&
        (move.isCrit || (attacker.hasAbility('Merciless') && defender.hasStatus('psn', 'tox'))) &&
        move.timesUsed === 1;
    let type = move.type;
    if (move.originalName === 'Weather Ball') {
        const isMegaSol = attacker.hasAbility('Mega Sol');
        type =
            field.hasWeather('Sun', 'Harsh Sunshine') || isMegaSol ? 'Fire'
                : field.hasWeather('Rain', 'Heavy Rain') ? 'Water'
                    : field.hasWeather('Sand') ? 'Rock'
                        : field.hasWeather('Hail', 'Snow') ? 'Ice'
                            : 'Normal';
        isMegaSol ? desc.attackerAbility = attacker.ability : desc.weather = field.weather;
        desc.moveType = type;
    }
    else if (move.originalName === 'Terrain Pulse' && (0, util_2.isGrounded)(attacker, field)) {
        type =
            field.hasTerrain('Electric') ? 'Electric'
                : field.hasTerrain('Grassy') ? 'Grass'
                    : field.hasTerrain('Misty') ? 'Fairy'
                        : field.hasTerrain('Psychic') ? 'Psychic'
                            : 'Normal';
        desc.terrain = field.terrain;
        if (!(move.named('Nature Power') && attacker.hasAbility('Prankster')) &&
            ((defender.types.includes('Dark') ||
                (field.hasTerrain('Psychic') && (0, util_2.isGrounded)(defender, field))))) {
            desc.moveType = type;
        }
    }
    else if (move.named('Aura Wheel')) {
        if (attacker.named('Morpeko')) {
            type = 'Electric';
        }
        else if (attacker.named('Morpeko-Hangry')) {
            type = 'Dark';
        }
    }
    else if (move.named('Raging Bull')) {
        if (attacker.named('Tauros-Paldea-Combat')) {
            type = 'Fighting';
        }
        else if (attacker.named('Tauros-Paldea-Blaze')) {
            type = 'Fire';
        }
        else if (attacker.named('Tauros-Paldea-Aqua')) {
            type = 'Water';
        }
        field.defenderSide.isReflect = false;
        field.defenderSide.isLightScreen = false;
        field.defenderSide.isAuroraVeil = false;
    }
    else if (move.named('Brick Break', 'Psychic Fangs')) {
        field.defenderSide.isReflect = false;
        field.defenderSide.isLightScreen = false;
        field.defenderSide.isAuroraVeil = false;
    }
    if (attacker.hasAbility('Electromorphosis') && attacker.abilityOn) {
        field.attackerSide.isCharge = true;
    }
    let hasAteAbilityTypeChange = false;
    let isAerilate = false;
    let isDragonize = false;
    let isPixilate = false;
    let isRefrigerate = false;
    let isLiquidVoice = false;
    const noTypeChange = move.named('Weather Ball', 'Terrain Pulse', 'Struggle');
    if (!noTypeChange) {
        const normal = type === 'Normal';
        if ((isAerilate = attacker.hasAbility('Aerilate') && normal)) {
            type = 'Flying';
        }
        else if ((isDragonize = attacker.hasAbility('Dragonize') && normal)) {
            type = 'Dragon';
        }
        else if ((isLiquidVoice = attacker.hasAbility('Liquid Voice') && !!move.flags.sound)) {
            type = 'Water';
        }
        else if ((isPixilate = attacker.hasAbility('Pixilate') && normal)) {
            type = 'Fairy';
        }
        else if ((isRefrigerate = attacker.hasAbility('Refrigerate') && normal)) {
            type = 'Ice';
        }
        if (isAerilate || isDragonize || isPixilate || isRefrigerate) {
            desc.attackerAbility = attacker.ability;
            hasAteAbilityTypeChange = true;
        }
        else if (isLiquidVoice) {
            desc.attackerAbility = attacker.ability;
        }
    }
    move.type = type;
    const isGhostRevealed = attacker.hasAbility('Scrappy');
    const type1Effectiveness = (0, util_2.getMoveEffectiveness)(gen, move, defender.types[0], isGhostRevealed, field.isGravity, false);
    const type2Effectiveness = defender.types[1]
        ? (0, util_2.getMoveEffectiveness)(gen, move, defender.types[1], isGhostRevealed, field.isGravity, false)
        : 1;
    let typeEffectiveness = type1Effectiveness * type2Effectiveness;
    if (typeEffectiveness === 0 && move.hasType('Ground') &&
        defender.hasItem('Iron Ball') && !defender.hasAbility('Klutz')) {
        typeEffectiveness = 1;
    }
    if (typeEffectiveness === 0) {
        return result;
    }
    if ((move.named('Steel Roller') && !field.terrain) ||
        (move.named('Poltergeist') && !defender.item)) {
        return result;
    }
    if ((move.hasType('Grass') && defender.hasAbility('Sap Sipper')) ||
        (move.hasType('Fire') && defender.hasAbility('Flash Fire')) ||
        (move.hasType('Water') && defender.hasAbility('Dry Skin', 'Storm Drain', 'Water Absorb')) ||
        (move.hasType('Electric') &&
            defender.hasAbility('Lightning Rod', 'Motor Drive', 'Volt Absorb')) ||
        (move.hasType('Ground') &&
            !field.isGravity && defender.hasAbility('Levitate', 'Eelevate')) ||
        (move.flags.bullet && defender.hasAbility('Bulletproof')) ||
        (move.flags.sound && !move.named('Clangorous Soul') && defender.hasAbility('Soundproof')) ||
        (move.priority > 0 && defender.hasAbility('Queenly Majesty', 'Armor Tail')) ||
        (move.hasType('Ground') && defender.hasAbility('Earth Eater'))) {
        desc.defenderAbility = defender.ability;
        return result;
    }
    if (move.hasType('Ground') && !field.isGravity && defender.hasItem('Air Balloon')) {
        desc.defenderItem = defender.item;
        return result;
    }
    if (move.priority > 0 && field.hasTerrain('Psychic') && (0, util_2.isGrounded)(defender, field)) {
        desc.terrain = field.terrain;
        return result;
    }
    desc.HPEVs = (0, util_2.getStatDescriptionText)(gen, defender, 'hp');
    const fixedDamage = (0, util_2.handleFixedDamageMoves)(attacker, move);
    if (fixedDamage) {
        if (attacker.hasAbility('Parental Bond')) {
            result.damage = [fixedDamage, fixedDamage];
            desc.attackerAbility = attacker.ability;
        }
        else {
            result.damage = fixedDamage;
        }
        return result;
    }
    if (move.named('Final Gambit')) {
        result.damage = attacker.curHP();
        return result;
    }
    if (move.hits > 1) {
        desc.hits = move.hits;
    }
    const turnOrder = attacker.stats.spe > defender.stats.spe ? 'first' : 'last';
    const basePower = calculateBasePowerChampions(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc);
    if (basePower === 0) {
        return result;
    }
    const attack = calculateAttackChampions(gen, attacker, defender, move, field, desc, isCritical);
    const defense = calculateDefenseChampions(gen, attacker, defender, move, field, desc, isCritical);
    const hitsPhysical = move.overrideDefensiveStat === 'def' || move.category === 'Physical';
    const defenseStat = hitsPhysical ? 'def' : 'spd';
    const baseDamage = calculateBaseDamageChampions(gen, attacker, defender, basePower, attack, defense, move, field, desc, isCritical);
    if ((attacker.hasAbility('Gale Wings') &&
        move.hasType('Flying') &&
        attacker.curHP() === attacker.maxHP())) {
        move.priority = 1;
        desc.attackerAbility = attacker.ability;
    }
    if (hasTerrainSeed(defender) &&
        field.hasTerrain(defender.item.substring(0, defender.item.indexOf(' '))) &&
        items_1.SEED_BOOSTED_STAT[defender.item] === defenseStat) {
        desc.defenderItem = defender.item;
    }
    let stabMod = (0, util_2.getStabMod)(attacker, move, desc);
    const applyBurn = attacker.hasStatus('brn') &&
        move.category === 'Physical' &&
        !attacker.hasAbility('Guts') &&
        !move.named('Facade');
    desc.isBurned = applyBurn;
    const finalMods = calculateFinalModsChampions(gen, attacker, defender, move, field, desc, isCritical, typeEffectiveness);
    let protect = false;
    if (field.defenderSide.isProtected &&
        (attacker.hasAbility('Unseen Fist', 'Piercing Drill') && move.flags.contact)) {
        protect = true;
        desc.isProtected = true;
    }
    const finalMod = (0, util_2.chainMods)(finalMods, 41, 131072);
    const isSpread = field.gameType !== 'Singles' &&
        ['allAdjacent', 'allAdjacentFoes'].includes(move.target);
    let childDamage;
    if (attacker.hasAbility('Parental Bond') && move.hits === 1 && !isSpread) {
        const child = attacker.clone();
        child.ability = 'Parental Bond (Child)';
        (0, util_2.checkMultihitBoost)(gen, child, defender, move, field, desc);
        childDamage = calculateChampions(gen, child, defender, move, field).damage;
        desc.attackerAbility = attacker.ability;
    }
    const damage = [];
    for (let i = 0; i < 16; i++) {
        damage[i] =
            (0, util_2.getFinalDamage)(baseDamage, i, typeEffectiveness, applyBurn, stabMod, finalMod, protect);
    }
    result.damage = childDamage ? [damage, childDamage] : damage;
    if (move.timesUsed > 1 || move.hits > 1) {
        const origDefBoost = desc.defenseBoost;
        const origAtkBoost = desc.attackBoost;
        let numAttacks = 1;
        if (move.timesUsed > 1) {
            desc.moveTurns = `over ${move.timesUsed} turns`;
            numAttacks = move.timesUsed;
        }
        else {
            numAttacks = move.hits;
        }
        let usedItems = [false, false];
        const damageMatrix = [damage];
        for (let times = 1; times < numAttacks; times++) {
            usedItems = (0, util_2.checkMultihitBoost)(gen, attacker, defender, move, field, desc, usedItems[0], usedItems[1]);
            const newAttack = calculateAttackChampions(gen, attacker, defender, move, field, desc, isCritical);
            const newDefense = calculateDefenseChampions(gen, attacker, defender, move, field, desc, isCritical);
            hasAteAbilityTypeChange = hasAteAbilityTypeChange &&
                attacker.hasAbility('Aerilate', 'Dragonize', 'Pixilate', 'Refrigerate');
            if (move.timesUsed > 1) {
                stabMod = (0, util_2.getStabMod)(attacker, move, desc);
            }
            const newBasePower = calculateBasePowerChampions(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc, times + 1);
            const newBaseDamage = calculateBaseDamageChampions(gen, attacker, defender, newBasePower, newAttack, newDefense, move, field, desc, isCritical);
            const newFinalMods = calculateFinalModsChampions(gen, attacker, defender, move, field, desc, isCritical, typeEffectiveness, times);
            const newFinalMod = (0, util_2.chainMods)(newFinalMods, 41, 131072);
            const damageArray = [];
            for (let i = 0; i < 16; i++) {
                const newFinalDamage = (0, util_2.getFinalDamage)(newBaseDamage, i, typeEffectiveness, applyBurn, stabMod, newFinalMod, protect);
                damageArray[i] = newFinalDamage;
            }
            damageMatrix[times] = damageArray;
        }
        result.damage = damageMatrix;
        desc.defenseBoost = origDefBoost;
        desc.attackBoost = origAtkBoost;
    }
    return result;
}
function calculateBasePowerChampions(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc, hit = 1) {
    const turnOrder = attacker.stats.spe > defender.stats.spe ? 'first' : 'last';
    let basePower;
    switch (move.name) {
        case 'Payback':
            basePower = move.bp * (turnOrder === 'last' ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Electro Ball':
            const r = Math.floor(attacker.stats.spe / defender.stats.spe);
            basePower = r >= 4 ? 150 : r >= 3 ? 120 : r >= 2 ? 80 : r >= 1 ? 60 : 40;
            if (defender.stats.spe === 0)
                basePower = 40;
            desc.moveBP = basePower;
            break;
        case 'Gyro Ball':
            basePower = Math.min(150, Math.floor((25 * defender.stats.spe) / attacker.stats.spe) + 1);
            if (attacker.stats.spe === 0)
                basePower = 1;
            desc.moveBP = basePower;
            break;
        case 'Punishment':
            basePower = Math.min(200, 60 + 20 * (0, util_2.countBoosts)(gen, defender.boosts));
            desc.moveBP = basePower;
            break;
        case 'Low Kick':
        case 'Grass Knot':
            const w = (0, util_2.getWeight)(defender, desc, 'defender');
            basePower = w >= 200 ? 120 : w >= 100 ? 100 : w >= 50 ? 80 : w >= 25 ? 60 : w >= 10 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Hex':
        case 'Infernal Parade':
            basePower = move.bp * (defender.status ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Barb Barrage':
            basePower = move.bp * (defender.hasStatus('psn', 'tox') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Heavy Slam':
        case 'Heat Crash':
            const wr = (0, util_2.getWeight)(attacker, desc, 'attacker') /
                (0, util_2.getWeight)(defender, desc, 'defender');
            basePower = wr >= 5 ? 120 : wr >= 4 ? 100 : wr >= 3 ? 80 : wr >= 2 ? 60 : 40;
            desc.moveBP = basePower;
            break;
        case 'Stored Power':
        case 'Power Trip':
            basePower = 20 + 20 * (0, util_2.countBoosts)(gen, attacker.boosts);
            desc.moveBP = basePower;
            break;
        case 'Acrobatics':
            basePower = move.bp * (!attacker.item ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Assurance':
            basePower = move.bp * (defender.hasAbility('Parental Bond (Child)') ? 2 : 1);
            break;
        case 'Smelling Salts':
            basePower = move.bp * (defender.hasStatus('par') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Weather Ball':
            basePower = move.bp * (field.weather || attacker.hasAbility('Mega Sol') ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Terrain Pulse':
            basePower = move.bp * ((0, util_2.isGrounded)(attacker, field) && field.terrain ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Rising Voltage':
            basePower = move.bp * (((0, util_2.isGrounded)(defender, field) && field.hasTerrain('Electric')) ? 2 : 1);
            desc.moveBP = basePower;
            break;
        case 'Fling':
            basePower = (0, items_1.getFlingPower)(attacker.item, gen.num);
            desc.moveBP = basePower;
            desc.attackerItem = attacker.item;
            break;
        case 'Eruption':
        case 'Dragon Energy':
        case 'Water Spout':
            basePower = Math.max(1, Math.floor((150 * attacker.curHP()) / attacker.maxHP()));
            desc.moveBP = basePower;
            break;
        case 'Flail':
        case 'Reversal':
            const p = Math.floor((48 * attacker.curHP()) / attacker.maxHP());
            basePower = p <= 1 ? 200 : p <= 4 ? 150 : p <= 9 ? 100 : p <= 16 ? 80 : p <= 32 ? 40 : 20;
            desc.moveBP = basePower;
            break;
        case 'Triple Axel':
            basePower = hit * 20;
            desc.moveBP = move.hits === 2 ? 60 : move.hits === 3 ? 120 : 20;
            break;
        case 'Crush Grip':
            basePower = 100 * Math.floor((defender.curHP() * 4096) / defender.maxHP());
            basePower = Math.floor(Math.floor((120 * basePower + 2048 - 1) / 4096) / 100) || 1;
            desc.moveBP = basePower;
            break;
        case 'Hard Press':
            basePower = 100 * Math.floor((defender.curHP() * 4096) / defender.maxHP());
            basePower = Math.floor(Math.floor((100 * basePower + 2048 - 1) / 4096) / 100) || 1;
            desc.moveBP = basePower;
            break;
        default:
            basePower = move.bp;
    }
    if (basePower === 0) {
        return 0;
    }
    const bpMods = calculateBPModsChampions(gen, attacker, defender, move, field, desc, basePower, hasAteAbilityTypeChange, turnOrder, hit);
    basePower = (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((basePower * (0, util_2.chainMods)(bpMods, 41, 2097152)) / 4096)));
    return basePower;
}
function calculateBPModsChampions(gen, attacker, defender, move, field, desc, basePower, hasAteAbilityTypeChange, turnOrder, hit) {
    const bpMods = [];
    const defenderItem = (defender.item && defender.item !== '')
        ? defender.item : defender.disabledItem;
    let resistedKnockOffDamage = !defenderItem;
    if (!resistedKnockOffDamage && defenderItem) {
        const item = gen.items.get((0, util_1.toID)(defenderItem));
        resistedKnockOffDamage = !!((item === null || item === void 0 ? void 0 : item.megaStone) &&
            (item.megaStone[defender.name] || Object.values(item.megaStone).includes(defender.name)));
    }
    if (!resistedKnockOffDamage && hit > 1 && !defender.hasAbility('Sticky Hold')) {
        resistedKnockOffDamage = true;
    }
    if ((move.named('Facade') && attacker.hasStatus('brn', 'par', 'psn', 'tox')) ||
        (move.named('Venoshock') && defender.hasStatus('psn', 'tox')) ||
        (move.named('Lash Out') && ((0, util_2.countBoosts)(gen, attacker.boosts) < 0))) {
        bpMods.push(8192);
        desc.moveBP = basePower * 2;
    }
    else if (move.named('Expanding Force') && (0, util_2.isGrounded)(attacker, field) && field.hasTerrain('Psychic')) {
        move.target = 'allAdjacentFoes';
        bpMods.push(6144);
        desc.moveBP = basePower * 1.5;
    }
    else if ((move.named('Knock Off') && !resistedKnockOffDamage) ||
        (move.named('Misty Explosion') && (0, util_2.isGrounded)(attacker, field) && field.hasTerrain('Misty')) ||
        (move.named('Grav Apple') && field.isGravity)) {
        bpMods.push(6144);
        desc.moveBP = basePower * 1.5;
    }
    else if (move.named('Solar Beam', 'Solar Blade') &&
        field.hasWeather('Rain', 'Sand', 'Hail', 'Snow') && !attacker.hasAbility('Mega Sol')) {
        bpMods.push(2048);
        desc.moveBP = basePower / 2;
        desc.weather = field.weather;
    }
    if (field.attackerSide.isHelpingHand) {
        bpMods.push(6144);
        desc.isHelpingHand = true;
    }
    const terrainMultiplier = 5325;
    if ((0, util_2.isGrounded)(attacker, field)) {
        if ((field.hasTerrain('Electric') && move.hasType('Electric')) ||
            (field.hasTerrain('Grassy') && move.hasType('Grass')) ||
            (field.hasTerrain('Psychic') && move.hasType('Psychic'))) {
            bpMods.push(terrainMultiplier);
            desc.terrain = field.terrain;
        }
    }
    if ((0, util_2.isGrounded)(defender, field)) {
        if ((field.hasTerrain('Misty') && move.hasType('Dragon')) ||
            (field.hasTerrain('Grassy') && move.named('Bulldoze', 'Earthquake'))) {
            bpMods.push(2048);
            desc.terrain = field.terrain;
        }
    }
    if ((attacker.hasAbility('Technician') && basePower <= 60) ||
        (attacker.hasAbility('Mega Launcher') && move.flags.pulse) ||
        (attacker.hasAbility('Strong Jaw') && move.flags.bite) ||
        (attacker.hasAbility('Steely Spirit') && move.hasType('Steel')) ||
        (attacker.hasAbility('Sharpness') && move.flags.slicing)) {
        bpMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Toxic Boost') &&
        attacker.hasStatus('psn', 'tox') && move.category === 'Physical') {
        bpMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    if (field.attackerSide.isCharge && move.hasType('Electric')) {
        bpMods.push(8192);
        desc.isCharge = true;
    }
    const aura = `${move.type} Aura`;
    const isAttackerAura = attacker.hasAbility(aura);
    const isDefenderAura = defender.hasAbility(aura);
    const isFieldFairyAura = field.isFairyAura && move.type === 'Fairy';
    const isFieldDarkAura = field.isDarkAura && move.type === 'Dark';
    const auraActive = isAttackerAura || isDefenderAura || isFieldFairyAura || isFieldDarkAura;
    if (auraActive) {
        bpMods.push(5448);
        if (isAttackerAura)
            desc.attackerAbility = attacker.ability;
        if (isDefenderAura)
            desc.defenderAbility = defender.ability;
    }
    if ((attacker.hasAbility('Sheer Force') &&
        (move.secondaries || move.named('Electro Shot', 'Order Up')) ||
        (attacker.hasAbility('Sand Force') &&
            field.hasWeather('Sand') && move.hasType('Rock', 'Ground', 'Steel')) ||
        (attacker.hasAbility('Analytic') &&
            (turnOrder !== 'first' || field.defenderSide.isSwitching === 'out' || attacker.abilityOn)) ||
        (attacker.hasAbility('Tough Claws') && move.flags.contact)) ||
        (attacker.hasAbility('Punk Rock') && move.flags.sound)) {
        bpMods.push(5325);
        desc.attackerAbility = attacker.ability;
    }
    if (attacker.hasAbility('Rivalry') && ![attacker.gender, defender.gender].includes('N')) {
        if (attacker.gender === defender.gender) {
            bpMods.push(5120);
            desc.rivalry = 'buffed';
        }
        else {
            bpMods.push(3072);
            desc.rivalry = 'nerfed';
        }
        desc.attackerAbility = attacker.ability;
    }
    if (hasAteAbilityTypeChange) {
        bpMods.push(4915);
    }
    if ((attacker.hasAbility('Reckless') && (move.recoil || move.hasCrashDamage)) ||
        (attacker.hasAbility('Iron Fist') && move.flags.punch)) {
        bpMods.push(4915);
        desc.attackerAbility = attacker.ability;
    }
    if (defender.hasAbility('Dry Skin') && move.hasType('Fire')) {
        bpMods.push(5120);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasAbility('Supreme Overlord') && attacker.alliesFainted) {
        const powMod = [4096, 4506, 4915, 5325, 5734, 6144];
        bpMods.push(powMod[Math.min(5, attacker.alliesFainted)]);
        desc.attackerAbility = attacker.ability;
        desc.alliesFainted = attacker.alliesFainted;
    }
    if (attacker.hasItem(`${move.type} Gem`)) {
        bpMods.push(5325);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.item && move.hasType((0, items_1.getItemBoostType)(attacker.item))) {
        bpMods.push(4915);
        desc.attackerItem = attacker.item;
    }
    else if ((attacker.hasItem('Muscle Band') && move.category === 'Physical') ||
        (attacker.hasItem('Wise Glasses') && move.category === 'Special')) {
        bpMods.push(4505);
        desc.attackerItem = attacker.item;
    }
    return bpMods;
}
function calculateAttackChampions(gen, attacker, defender, move, field, desc, isCritical = false) {
    let attack;
    const attackSource = move.named('Foul Play') ? defender : attacker;
    const attackStat = move.named('Body Press')
        ? (field.isWonderRoom ? 'spd' : 'def')
        : (move.category === 'Special' ? 'spa' : 'atk');
    desc.attackEVs =
        move.named('Foul Play')
            ? (0, util_2.getStatDescriptionText)(gen, attackSource, attackStat, field.defenderSide.isPowerTrick)
            : (0, util_2.getStatDescriptionText)(gen, attackSource, attackStat, field.attackerSide.isPowerTrick, field.isWonderRoom);
    if (field.attackerSide.isPowerTrick) {
        if ((move.category === 'Physical' && !move.named('Foul Play')) || move.named('Body Press')) {
            desc.isPowerTrickAttacker = true;
        }
    }
    const boosts = attackSource.boosts[attackStat];
    if (boosts === 0 || (isCritical && boosts < 0)) {
        attack = attackSource.rawStats[attackStat];
    }
    else if (defender.hasAbility('Unaware')) {
        attack = attackSource.rawStats[attackStat];
        desc.defenderAbility = defender.ability;
    }
    else {
        attack = (0, util_2.getModifiedStat)(attackSource.rawStats[attackStat], boosts);
        desc.attackBoost = boosts;
    }
    if (attacker.hasAbility('Hustle') && move.category === 'Physical') {
        attack = (0, util_2.pokeRound)((attack * 3) / 2);
        desc.attackerAbility = attacker.ability;
    }
    const atMods = calculateAtModsChampions(gen, attacker, defender, move, field, desc);
    attack = (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((attack * (0, util_2.chainMods)(atMods, 410, 131072)) / 4096)));
    return attack;
}
function calculateAtModsChampions(gen, attacker, defender, move, field, desc) {
    const atMods = [];
    if (attacker.hasAbility('Slow Start') && attacker.abilityOn) {
        atMods.push(2048);
        desc.attackerAbility = attacker.ability;
    }
    else if ((attacker.hasAbility('Solar Power') &&
        field.hasWeather('Sun') &&
        move.category === 'Special')) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
        desc.weather = field.weather;
    }
    else if ((attacker.hasAbility('Guts') && attacker.status && move.category === 'Physical') ||
        (attacker.curHP() <= attacker.maxHP() / 3 &&
            ((attacker.hasAbility('Overgrow') && move.hasType('Grass')) ||
                (attacker.hasAbility('Blaze') && move.hasType('Fire')) ||
                (attacker.hasAbility('Torrent') && move.hasType('Water')) ||
                (attacker.hasAbility('Swarm') && move.hasType('Bug')))) ||
        (move.category === 'Special' && attacker.abilityOn && attacker.hasAbility('Plus', 'Minus'))) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (field.attackerSide.isFireBoost && move.hasType('Fire')) {
        atMods.push(6144);
        desc.isFireBoost = true;
    }
    else if ((attacker.hasAbility('Dragon\'s Maw') && move.hasType('Dragon')) ||
        (attacker.hasAbility('Fire Mane') && move.hasType('Fire'))) {
        atMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Transistor') && move.hasType('Electric')) {
        atMods.push(5325);
        desc.attackerAbility = attacker.ability;
    }
    else if ((attacker.hasAbility('Water Bubble') && move.hasType('Water')) ||
        (attacker.hasAbility('Huge Power', 'Pure Power') && move.category === 'Physical')) {
        atMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    else if (attacker.hasAbility('Stakeout') && attacker.abilityOn) {
        atMods.push(8192);
        desc.attackerAbility = attacker.ability;
    }
    if ((defender.hasAbility('Thick Fat') && move.hasType('Fire', 'Ice')) ||
        (defender.hasAbility('Water Bubble') && move.hasType('Fire')) ||
        (defender.hasAbility('Purifying Salt') && move.hasType('Ghost'))) {
        atMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    if (defender.hasAbility('Heatproof') && move.hasType('Fire')) {
        atMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasItem('Light Ball') && attacker.name.includes('Pikachu')) {
        atMods.push(8192);
        desc.attackerItem = attacker.item;
    }
    else if ((attacker.hasItem('Choice Band') && move.category === 'Physical') ||
        (attacker.hasItem('Choice Specs') && move.category === 'Special')) {
        atMods.push(6144);
        desc.attackerItem = attacker.item;
    }
    return atMods;
}
function calculateDefenseChampions(gen, attacker, defender, move, field, desc, isCritical = false) {
    let defense;
    const hitsPhysical = move.overrideDefensiveStat === 'def' || move.category === 'Physical';
    const defenseStat = hitsPhysical ? 'def' : 'spd';
    desc.defenseEVs = (0, util_2.getStatDescriptionText)(gen, defender, defenseStat, field.defenderSide.isPowerTrick, field.isWonderRoom);
    if (field.defenderSide.isPowerTrick && (field.isWonderRoom !== hitsPhysical)) {
        desc.isPowerTrickDefender = true;
    }
    const boosts = defender.boosts[defenseStat];
    if (boosts === 0 ||
        (isCritical && boosts > 0) ||
        move.ignoreDefensive) {
        defense = defender.rawStats[defenseStat];
    }
    else if (attacker.hasAbility('Unaware')) {
        defense = defender.rawStats[defenseStat];
        desc.attackerAbility = attacker.ability;
    }
    else {
        defense = (0, util_2.getModifiedStat)(defender.rawStats[defenseStat], boosts);
        desc.defenseBoost = boosts;
    }
    if (!attacker.hasAbility('Mega Sol')) {
        if (field.hasWeather('Sand') && defender.hasType('Rock') && !hitsPhysical) {
            defense = (0, util_2.pokeRound)((defense * 3) / 2);
            desc.weather = field.weather;
        }
        if (field.hasWeather('Snow') && defender.hasType('Ice') && hitsPhysical) {
            defense = (0, util_2.pokeRound)((defense * 3) / 2);
            desc.weather = field.weather;
        }
    }
    const dfMods = calculateDfModsChampions(gen, attacker, defender, move, field, desc, isCritical, hitsPhysical);
    return (0, util_2.OF16)(Math.max(1, (0, util_2.pokeRound)((defense * (0, util_2.chainMods)(dfMods, 410, 131072)) / 4096)));
}
function calculateDfModsChampions(gen, attacker, defender, move, field, desc, isCritical = false, hitsPhysical = false) {
    const dfMods = [];
    if (defender.hasAbility('Marvel Scale') && defender.status && hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Grass Pelt') &&
        field.hasTerrain('Grassy') &&
        hitsPhysical) {
        dfMods.push(6144);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Fur Coat') && hitsPhysical) {
        dfMods.push(8192);
        desc.defenderAbility = defender.ability;
    }
    if (!hitsPhysical && defender.hasItem('Assault Vest')) {
        dfMods.push(6144);
        desc.defenderItem = defender.item;
    }
    return dfMods;
}
function calculateBaseDamageChampions(gen, attacker, defender, basePower, attack, defense, move, field, desc, isCritical = false) {
    let baseDamage = (0, util_2.getBaseDamage)(attacker.level, basePower, attack, defense);
    const isSpread = field.gameType !== 'Singles' &&
        ['allAdjacent', 'allAdjacentFoes'].includes(move.target);
    if (isSpread) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 3072) / 4096);
    }
    if (attacker.hasAbility('Parental Bond (Child)')) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 1024) / 4096);
    }
    const isMegaSol = attacker.hasAbility('Mega Sol');
    if (((field.hasWeather('Sun') || isMegaSol) && move.hasType('Fire')) ||
        ((field.hasWeather('Rain') && !isMegaSol) && move.hasType('Water'))) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 6144) / 4096);
        isMegaSol ? desc.attackerAbility = attacker.ability : desc.weather = field.weather;
    }
    else if (((field.hasWeather('Sun') || isMegaSol) && move.hasType('Water')) ||
        (field.hasWeather('Rain') && move.hasType('Fire'))) {
        baseDamage = (0, util_2.pokeRound)((0, util_2.OF32)(baseDamage * 2048) / 4096);
        isMegaSol ? desc.attackerAbility = attacker.ability : desc.weather = field.weather;
    }
    if (isCritical) {
        baseDamage = Math.floor((0, util_2.OF32)(baseDamage * 1.5));
        desc.isCritical = isCritical;
    }
    return baseDamage;
}
function calculateFinalModsChampions(gen, attacker, defender, move, field, desc, isCritical = false, typeEffectiveness, hitCount = 0) {
    const finalMods = [];
    if (field.defenderSide.isReflect && move.category === 'Physical' &&
        !isCritical && !field.defenderSide.isAuroraVeil) {
        finalMods.push(field.gameType !== 'Singles' ? 2732 : 2048);
        desc.isReflect = true;
    }
    else if (field.defenderSide.isLightScreen && move.category === 'Special' &&
        !isCritical && !field.defenderSide.isAuroraVeil) {
        finalMods.push(field.gameType !== 'Singles' ? 2732 : 2048);
        desc.isLightScreen = true;
    }
    if (field.defenderSide.isAuroraVeil && !isCritical) {
        finalMods.push(field.gameType !== 'Singles' ? 2732 : 2048);
        desc.isAuroraVeil = true;
    }
    if (attacker.hasAbility('Sniper') && isCritical) {
        finalMods.push(6144);
        desc.attackerAbility = attacker.ability;
    }
    if (defender.hasAbility('Multiscale') &&
        defender.curHP() === defender.maxHP() &&
        hitCount === 0 &&
        (!field.defenderSide.isSR && (!field.defenderSide.spikes || defender.hasType('Flying'))) &&
        !attacker.hasAbility('Parental Bond (Child)')) {
        finalMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    const halveContactMoveDmg = defender.hasAbility('Fluffy') || defender.hasAbility('Aura Guard');
    if (halveContactMoveDmg && move.flags.contact && !attacker.hasAbility('Long Reach')) {
        finalMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    else if (defender.hasAbility('Punk Rock') && move.flags.sound) {
        finalMods.push(2048);
        desc.defenderAbility = defender.ability;
    }
    if (defender.hasAbility('Solid Rock', 'Filter') && typeEffectiveness > 1) {
        finalMods.push(3072);
        desc.defenderAbility = defender.ability;
    }
    if (field.defenderSide.isFriendGuard) {
        finalMods.push(3072);
        desc.isFriendGuard = true;
    }
    if (defender.hasAbility('Fluffy') && move.hasType('Fire')) {
        finalMods.push(8192);
        desc.defenderAbility = defender.ability;
    }
    if (attacker.hasItem('Expert Belt') && typeEffectiveness > 1) {
        finalMods.push(4915);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem('Life Orb')) {
        finalMods.push(5324);
        desc.attackerItem = attacker.item;
    }
    else if (attacker.hasItem('Metronome') && move.timesUsedWithMetronome >= 1) {
        const timesUsedWithMetronome = Math.floor(move.timesUsedWithMetronome);
        if (timesUsedWithMetronome <= 4) {
            finalMods.push(4096 + timesUsedWithMetronome * 819);
        }
        else {
            finalMods.push(8192);
        }
        desc.attackerItem = attacker.item;
    }
    if (move.hasType((0, items_1.getBerryResistType)(defender.item)) &&
        (typeEffectiveness > 1 || move.hasType('Normal')) &&
        hitCount === 0 &&
        !attacker.hasAbility('Unnerve')) {
        if (defender.hasAbility('Ripen')) {
            finalMods.push(1024);
        }
        else {
            finalMods.push(2048);
        }
        desc.defenderItem = defender.item;
    }
    return finalMods;
}
function hasTerrainSeed(pokemon) {
    return pokemon.hasItem('Electric Seed', 'Misty Seed', 'Grassy Seed', 'Psychic Seed');
}
//# sourceMappingURL=champions.js.map
};
const cache={};function norm(from,req){if(!req.startsWith("."))return req;const a=from.split("/");a.pop();for(const x of req.split("/")){if(x==="..")a.pop();else if(x!==".")a.push(x);}return a.join("/");}function req(id,from=""){let key=norm(from,id);if(!modules[key]&&modules[key+"/index"])key+="/index";if(!modules[key])throw Error("Missing module "+key);if(cache[key])return cache[key].exports;const m={exports:{}};cache[key]=m;modules[key](x=>req(x,key),m,m.exports);return m.exports;}const calc=req("index");const mech=req("mechanics/champions");global.ChampionsDamage={...calc,calculateChampions:mech.calculateChampions};})(window);