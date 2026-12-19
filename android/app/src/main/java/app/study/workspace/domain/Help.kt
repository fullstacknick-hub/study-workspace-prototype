package app.study.workspace.domain

import java.math.BigDecimal
import java.math.RoundingMode
import kotlin.math.abs

/** Help ladder: levels 1-2 are free; 3-4 open after one written attempt; each opens after the one before. */
enum class LadderLevel { Hint, Pointer, OneStep, FullExplanation }

enum class LevelState { Open, Next, NeedsAttempt, Later }

object HelpLadder {
    /**
     * [opened]: how many levels the student has opened so far (0 to 4).
     * [level]: the level's index, 0 for Hint.
     */
    fun levelState(opened: Int, level: Int, hasAttempt: Boolean): LevelState = when {
        level < opened -> LevelState.Open
        level > opened -> LevelState.Later
        level >= 2 && !hasAttempt -> LevelState.NeedsAttempt
        else -> LevelState.Next
    }
}

/** A stored key point a teach-back is graded against. */
data class KeyPoint(val text: String, val anchor: String, val essential: Boolean = true)

/** What the grader found: covered and missing key points, and quoted contradictions. */
data class TeachBackResult(
    val covered: List<KeyPoint>,
    val missing: List<KeyPoint>,
    val contradictions: List<String>,
)

object TeachBack {
    /** Pass rule: every essential key point covered (with a verified quote) and no verified contradiction. */
    fun passes(r: TeachBackResult): Boolean = r.missing.none { it.essential } && r.contradictions.isEmpty()
}

enum class ElasticityKind { Elastic, Inelastic, UnitElastic }

/** F3.5: midpoint elasticity computed by code, each step shown. */
data class MidpointElasticity(
    val e: Double,
    val abs: Double,
    val kind: ElasticityKind,
    /** (formula, worked line) pairs. Math notation reads the same in both languages. */
    val steps: List<Pair<String, String>>,
)

object Calculations {
    fun midpointElasticity(p1: Double, p2: Double, q1: Double, q2: Double): MidpointElasticity {
        val dP = p2 - p1
        val dQ = q2 - q1
        val pm = (p1 + p2) / 2
        val qm = (q1 + q2) / 2
        val pctP = dP / pm
        val pctQ = dQ / qm
        val e = pctQ / pctP
        val absE = abs(e)
        val kind = when {
            absE > 1 -> ElasticityKind.Elastic
            absE < 1 -> ElasticityKind.Inelastic
            else -> ElasticityKind.UnitElastic
        }
        return MidpointElasticity(
            e = round(e, 3),
            abs = round(absE, 3),
            kind = kind,
            steps = listOf(
                "ΔP = P₂ − P₁" to "${num(p2)} − ${num(p1)} = ${num(dP)}",
                "P̄ = (P₁ + P₂) ÷ 2" to "(${num(p1)} + ${num(p2)}) ÷ 2 = ${num(pm)}",
                "%ΔP = ΔP ÷ P̄" to "${num(dP)} ÷ ${num(pm)} = ${num(round(pctP))} (${num(round(pctP * 100, 1))}%)",
                "ΔQ = Q₂ − Q₁" to "${num(q2)} − ${num(q1)} = ${num(dQ)}",
                "Q̄ = (Q₁ + Q₂) ÷ 2" to "(${num(q1)} + ${num(q2)}) ÷ 2 = ${num(qm)}",
                "%ΔQ = ΔQ ÷ Q̄" to "${num(dQ)} ÷ ${num(qm)} = ${num(round(pctQ))} (${num(round(pctQ * 100, 1))}%)",
                "E = %ΔQ ÷ %ΔP" to "${num(round(pctQ))} ÷ ${num(round(pctP))} = ${num(round(e, 3))}",
            ),
        )
    }

    /** Rounds half up toward positive infinity, as JavaScript's Math.round does. */
    internal fun round(x: Double, digits: Int = 4): Double =
        BigDecimal(x).setScale(digits, if (x < 0) RoundingMode.HALF_DOWN else RoundingMode.HALF_UP).toDouble()

    /** Shortest form ("50", "0.4", "28.6") with a real minus sign (U+2212), as in the expressions. */
    internal fun num(x: Double): String {
        val plain = BigDecimal(x.toString()).stripTrailingZeros().toPlainString()
        return if (plain.startsWith("-")) "−" + plain.drop(1) else plain
    }
}
