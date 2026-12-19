package app.study.workspace.data

import app.study.workspace.domain.Card
import app.study.workspace.domain.CardType
import app.study.workspace.domain.EventType
import app.study.workspace.domain.HistoryEntry
import app.study.workspace.domain.MasteryState
import app.study.workspace.domain.Origin
import app.study.workspace.domain.Reason
import java.time.LocalDate

/*
 * The prototype's sample course (prototype/js/data.js), for the fake repository and previews.
 * All course text was written for the prototype; it is sample material, not taken from a
 * published textbook. Canned model output (help ladders, teach-back grading, Ask) moves over
 * with the screens that use it.
 */
object SampleData {
    val TODAY: LocalDate = LocalDate.of(2026, 12, 17)

    private fun d(s: String) = LocalDate.parse(s)

    val courses = listOf(
        Course("econ", "Principles of Microeconomics", "ECON 1101", "Autumn 2026", "en"),
        Course("stat", "Statistics for Social Science", "STAT 2001", "Autumn 2026", "en"),
        Course("writ", "Academic Writing in English", "ENG 1003", "Autumn 2026", "en"),
    )

    val sources = listOf(
        Source("s-ch5", "econ", SourceType.Pdf, "Chapter 5: Elasticity", "Course reader, English", 24, "en", d("2026-12-02"), d("2026-12-16"), 0.38f),
        Source("s-l6", "econ", SourceType.Slides, "Lecture 6: Elasticity", "Slides exported as PDF", 38, "en", d("2026-12-09"), d("2026-12-15"), 0.5f, newVersion = true),
        Source("s-ps3", "econ", SourceType.Image, "Problem set 3", "2 photos, recognized text", 2, "en", d("2026-12-14"), d("2026-12-14"), 1f, ocrFlag = true),
        Source("s-n1", "econ", SourceType.Note, "My notes: elasticity", "Typed note", 1, "zh", d("2026-12-10"), d("2026-12-16"), 1f),
        Source("s-st7", "stat", SourceType.Pdf, "Chapter 7: Sampling distributions", "Course reader, English", 31, "en", d("2026-11-25"), d("2026-12-11"), 0.72f),
        Source("s-st9", "stat", SourceType.Slides, "Lecture 9: Confidence intervals", "Slides exported as PDF", 41, "en", d("2026-12-08"), d("2026-12-12"), 0.2f),
        Source("s-w2", "writ", SourceType.Pdf, "Paraphrasing and citation guide", "Handout, English", 12, "en", d("2026-11-18"), d("2026-12-03"), 1f),
    )

    val passages = listOf(
        Passage(
            "p1", "s-ch5", Anchor(112, 1), heading = "5.1 Price elasticity of demand",
            text = "Price elasticity of demand measures how strongly the quantity demanded of a good responds to a change in its price. It is calculated as the percentage change in quantity demanded divided by the percentage change in price. Because price and quantity demanded move in opposite directions, the result is negative; economists usually report its absolute value.",
            zh = "需求价格弹性衡量的是某种商品的需求量对其价格变化的反应程度。它等于需求量变动的百分比除以价格变动的百分比。由于价格与需求量呈反方向变动，计算结果为负数；经济学家通常报告其绝对值。",
            terms = listOf("price elasticity of demand", "quantity demanded"),
        ),
        Passage(
            "p2", "s-ch5", Anchor(112, 2),
            text = "When the absolute value is greater than 1, demand is elastic: quantity responds more than proportionally to price. When it is less than 1, demand is inelastic. When it equals exactly 1, demand is unit elastic, and a change in price leaves total spending on the good unchanged.",
            zh = "当绝对值大于 1 时，需求富有弹性：需求量的变动比例大于价格的变动比例。当绝对值小于 1 时，需求缺乏弹性。当它恰好等于 1 时，需求为单位弹性，价格变化不会改变消费者在该商品上的总支出。",
            // The student corrected the model's wording ("总花费" -> "总支出"); the AI original stays viewable.
            zhEdited = true,
            zhOriginal = "当绝对值大于 1 时，需求是有弹性的：数量的反应超过价格的比例。当小于 1 时，需求缺乏弹性。当恰好等于 1 时，需求是单位弹性，价格变化使该商品的总花费保持不变。",
            terms = listOf("elastic", "inelastic", "unit elastic"),
        ),
        Passage(
            "p3", "s-ch5", Anchor(113, 1),
            text = "To avoid getting a different answer depending on the direction of the change, the midpoint method divides each change by the average of the starting and ending values. If the price of a concert ticket rises from \$40 to \$60 while tickets sold fall from 1,200 to 900, the percentage change in price is 40% and the percentage change in quantity is about 28.6%, so the elasticity is about 0.71 and demand is inelastic over this range.",
            zh = "为了避免因变动方向不同而得到不同的结果，中点法用起点值与终点值的平均数去除各自的变动量。如果音乐会门票的价格从 40 美元涨到 60 美元，而售出的门票从 1,200 张降到 900 张，那么价格变动的百分比为 40%，需求量变动的百分比约为 28.6%，因此弹性约为 0.71，在这一区间内需求缺乏弹性。",
            terms = listOf("midpoint method"),
            formula = true,
        ),
        Passage(
            "p4", "s-ch5", Anchor(113, 2),
            text = "Along a straight-line demand curve the slope is constant, but elasticity is not. At high prices and low quantities, a one-unit change in quantity is a large percentage of a small number, so demand is elastic; at low prices and high quantities the same change is a small percentage, so demand is inelastic.",
            zh = "在一条直线型需求曲线上，斜率是不变的，但弹性却会变化。在高价格、低需求量的区段，需求量变动一个单位相对于较小的基数而言是很大的百分比，因此需求富有弹性；在低价格、高需求量的区段，同样的变动只是很小的百分比，因此需求缺乏弹性。",
            terms = listOf("demand curve"),
        ),
        Passage(
            "p5", "s-ch5", Anchor(114, 1),
            text = "Several factors shape how elastic demand is. Goods with close substitutes, such as one brand of bottled water, tend to have elastic demand. Necessities such as insulin tend to have inelastic demand. Demand also becomes more elastic as the time horizon lengthens, because buyers find more ways to adjust.",
            zh = "有几个因素决定需求弹性的大小。有相近替代品的商品（例如某一品牌的瓶装水）往往需求富有弹性。胰岛素这样的必需品往往需求缺乏弹性。随着时间跨度的延长，需求也会变得更富有弹性，因为购买者能找到更多的调整方式。",
            terms = listOf("substitutes", "necessities", "time horizon"),
        ),
        Passage(
            "p6", "s-ch5", Anchor(115, 1), heading = "5.2 Elasticity and total revenue",
            text = "Total revenue is the price of a good times the quantity sold. If demand is inelastic, a price increase raises total revenue, because the fall in quantity is proportionally smaller than the rise in price. If demand is elastic, a price increase lowers total revenue.",
            zh = "总收益等于商品价格乘以销售量。如果需求缺乏弹性，提价会使总收益增加，因为需求量下降的比例小于价格上涨的比例。如果需求富有弹性，提价会使总收益减少。",
            terms = listOf("total revenue"),
        ),
        Passage(
            "p7", "s-ch5", Anchor(115, 2),
            text = "Cigarette taxes show why this matters for policy. Because smokers respond only weakly to price in the short run, a higher tax raises revenue at first; over several years, as fewer young people start smoking, quantity falls further and the revenue gain shrinks.",
            zh = "香烟税说明了这一点在政策上的意义。由于吸烟者在短期内对价格的反应很弱，提高税率起初会增加税收；但在数年之内，随着开始吸烟的年轻人减少，需求量会进一步下降，税收的增幅也随之缩小。",
            terms = listOf("total revenue"),
            lowConfidence = "Term “revenue gain” is not in your glossary",
        ),
        Passage(
            "p-l14", "s-l6", Anchor(14, 1), heading = "Slide 14",
            text = "Elasticity varies along a linear demand curve. Upper half: |E| > 1 (elastic). Midpoint: |E| = 1. Lower half: |E| < 1 (inelastic).",
            zh = "弹性沿线性需求曲线变化。上半段：|E| > 1（富有弹性）。中点：|E| = 1。下半段：|E| < 1（缺乏弹性）。",
        ),
        Passage(
            "p-l21", "s-l6", Anchor(21, 1), heading = "Slide 21",
            text = "Short-run vs long-run: gasoline demand elasticity about 0.1 to 0.3 in the first year, about 0.6 to 0.8 after five years.",
            zh = "短期与长期：汽油需求弹性在第一年约为 0.1 至 0.3，五年后约为 0.6 至 0.8。",
        ),
        Passage(
            "p-st3", "s-st7", Anchor(203, 3),
            text = "A percentage change depends on the base you divide by; reporting changes relative to a midpoint or average makes them symmetric.",
            zh = "百分比变化取决于所除的基数；以中点或平均值为基准报告变化，可以使其对称。",
        ),
    )

    val glossary = listOf(
        GlossaryEntry("g1", "price elasticity of demand", "需求价格弹性", "Percentage change in quantity demanded divided by percentage change in price.", "Economics", listOf("p1"), locked = true),
        GlossaryEntry("g2", "elastic", "富有弹性", "Absolute elasticity greater than 1.", "Economics", listOf("p2"), locked = true),
        GlossaryEntry("g3", "inelastic", "缺乏弹性", "Absolute elasticity less than 1.", "Economics", listOf("p2"), locked = true),
        GlossaryEntry("g4", "midpoint method", "中点法", "Divides each change by the average of the start and end values.", "Economics", listOf("p3"), locked = true),
        GlossaryEntry("g5", "total revenue", "总收益", "Price times quantity sold.", "Economics", listOf("p6"), locked = false),
        GlossaryEntry("g6", "substitutes", "替代品", "Goods that can be used in place of each other.", "Economics", listOf("p5"), locked = false),
    )

    val deviceStates = listOf(DeviceState("tablet", "s-ch5", 113, d("2026-12-16")))

    val offlineQueue = listOf(QueuedRequest("oq1", 114, "s-ch5", "2026-12-16 22:40"))

    private fun h(date: String, from: MasteryState, to: MasteryState, event: EventType, reason: Reason) =
        HistoryEntry(d(date), from, to, event, reason)

    val cards = listOf(
        Card(
            "c1", "econ", CardType.Question, "Why does elasticity change along a straight demand line when the slope stays the same?",
            anchors = listOf("p-l14"), state = MasteryState.Confused, origin = Origin.Student, due = d("2026-12-17"), ladderKey = "line",
            note = "I don’t see why a constant slope does not mean constant responsiveness.",
            history = listOf(h("2026-12-15", MasteryState.New, MasteryState.Confused, EventType.MarkConfused, Reason.MarkedConfused(d("2026-12-15"), false))),
        ),
        Card(
            "c2", "econ", CardType.Concept, "Price elasticity of demand: what it measures and how to read its size",
            anchors = listOf("p1", "p2"), state = MasteryState.Explained, origin = Origin.Ai, edited = true, due = d("2026-12-17"),
            history = listOf(
                h("2026-12-11", MasteryState.New, MasteryState.Practicing, EventType.Attempt, Reason.FirstAttempt(d("2026-12-11"))),
                h("2026-12-15", MasteryState.Practicing, MasteryState.Explained, EventType.TeachBack, Reason.Explained(d("2026-12-17"))),
            ),
        ),
        Card(
            "c3", "econ", CardType.Concept, "Midpoint method for percentage changes",
            anchors = listOf("p3", "p-st3"), state = MasteryState.Practicing, origin = Origin.Ai, due = d("2026-12-17"), ladderKey = "midpoint",
            history = listOf(h("2026-12-13", MasteryState.Confused, MasteryState.Practicing, EventType.Attempt, Reason.FirstAttempt(d("2026-12-13")))),
        ),
        Card(
            "c4", "econ", CardType.Question, "If demand is inelastic and the price rises, which way does total revenue move, and why?",
            anchors = listOf("p6"), state = MasteryState.New, origin = Origin.Ai, due = d("2026-12-18"), ladderKey = "revenue",
        ),
        Card(
            "c5", "econ", CardType.Term, "Substitutes and elasticity",
            anchors = listOf("p5"), state = MasteryState.Retained, origin = Origin.Student, due = d("2027-01-09"), checksPassed = 3, step = 3,
            history = listOf(
                h("2026-11-24", MasteryState.Explained, MasteryState.Retained, EventType.Check, Reason.Retained(2, d("2026-12-08"))),
                h("2026-12-10", MasteryState.Retained, MasteryState.Retained, EventType.Check, Reason.RetainedChecked(d("2026-12-10"), d("2027-01-09"))),
            ),
        ),
        Card("c6", "stat", CardType.Concept, "Standard error vs standard deviation", anchors = listOf("p-st3"), state = MasteryState.Practicing, origin = Origin.Student, due = d("2026-12-17")),
        Card("c7", "stat", CardType.Question, "Why does the sampling distribution narrow as n grows?", anchors = listOf("p-st3"), state = MasteryState.Explained, origin = Origin.Ai, due = d("2026-12-19"), checksPassed = 1, step = 1),
        Card("c8", "econ", CardType.Concept, "Cross elasticity of demand", anchors = listOf("p5"), state = MasteryState.New, origin = Origin.Ai),
        Card("c9", "econ", CardType.Concept, "Why long-run demand is more elastic than short-run demand", anchors = listOf("p5", "p-l21"), state = MasteryState.Practicing, origin = Origin.Student, due = d("2026-12-18")),
        Card("c10", "stat", CardType.Term, "Confidence level vs confidence interval", anchors = emptyList(), state = MasteryState.New, origin = Origin.Ai),
    )

    val projects = listOf(
        Project(
            "pr1", "econ", "Group report: should the city raise its cigarette tax?", d("2027-01-08"),
            members = listOf(Member("me", "You"), Member("m2", "Lin Xiao"), Member("m3", "Zhou Zihan"), Member("m4", "Chen Yu")),
            draft = listOf(
                DraftSection(
                    "d1", "Background",
                    listOf(
                        Claim("Smokers respond only weakly to cigarette prices in the short run.", ClaimStatus.Supported, listOf("p7")),
                        Claim("Demand for necessities such as insulin is inelastic.", ClaimStatus.Supported, listOf("p5")),
                    ),
                ),
                DraftSection(
                    "d2", "Argument",
                    listOf(
                        Claim("Because demand is inelastic, a higher tax raises total revenue at first.", ClaimStatus.Supported, listOf("p6", "p7")),
                        Claim("Revenue keeps rising every year after the tax increase.", ClaimStatus.None, emptyList()),
                        Claim("Long-run demand is more elastic than short-run demand.", ClaimStatus.Partly, listOf("p5", "p-l21")),
                    ),
                ),
            ),
            questions = listOf(
                OpenQuestion("q1", "Find a local estimate of cigarette demand elasticity", "Zhou Zihan", QuestionStatus.Open),
                OpenQuestion("q2", "Check whether slide 21 numbers are for gasoline only", "You", QuestionStatus.Checking),
                OpenQuestion("q3", "Agree on the revenue time frame (1 year or 5 years)", "Lin Xiao", QuestionStatus.Resolved, listOf("p7")),
            ),
        ),
    )
}
