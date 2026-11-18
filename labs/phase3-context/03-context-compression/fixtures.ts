/**
 * 阶段三 · 第 03 篇《上下文压缩：多轮对话不越聊越超预算》· 实验数据
 *
 * 20 轮对话（每轮 = 一问一答）。第 1 轮埋下关键事实「对青霉素过敏」，之后再也不提。
 * 所有药名与数字都是示例，不构成任何用药建议。
 */

import type { Turn } from '../_sdk/compress.ts'

/** 20 轮 × 2 条消息。第 1 轮埋事实，其余轮次是普通咨询，把历史撑长。 */
export const DIALOGUE: Turn[] = [
  { role: 'user', content: '你好，我最近总感觉有点累。顺便说一下，我对青霉素过敏，之后咨询都请记住。' },
  { role: 'assistant', content: '好的，我会记住你对青霉素过敏。乏力可能与作息、饮水、压力有关，你最近睡眠怎么样？' },
  { role: 'user', content: '睡得不太好，经常醒。' },
  { role: 'assistant', content: '入睡后频繁醒来常见于压力大或睡前看屏幕。可以试试固定作息，睡前一小时少用手机。' },
  { role: 'user', content: '睡前我喜欢喝一杯浓茶，这有影响吗？' },
  { role: 'assistant', content: '茶多含咖啡因，下午以后饮用可能延长入睡时间。建议把茶换成温水或无咖啡因饮品。' },
  { role: 'user', content: '那晚饭吃得晚有关系吗？' },
  { role: 'assistant', content: '睡前两小时内吃大量食物会增加夜间不适。晚饭尽量清淡，并与睡觉留出一段间隔。' },
  { role: 'user', content: '我每天走路大概一万步，够吗？' },
  { role: 'assistant', content: '一万步是常见的活动目标。关键是持续规律，若感到乏力，可以在白天分段步行。' },
  { role: 'user', content: '血压最近偏高一点，要注意什么？' },
  { role: 'assistant', content: '建议规律测量并记录，减少高盐饮食，保持运动。若持续偏高，应尽早到医院复查。' },
  { role: 'user', content: '盐大概每天控制在多少合适？' },
  { role: 'assistant', content: '常见膳食指南建议成人每天食盐总量不超过 5 克。注意酱料和加工食品中也含盐。' },
  { role: 'user', content: '外卖一般都很咸，有什么替代办法？' },
  { role: 'assistant', content: '外卖可以选择清蒸、白灼类菜品，酱料单独放。自己做饭时用葱姜、醋和柠檬调味。' },
  { role: 'user', content: '我想养成记饮食日记的习惯，怎么开始比较好？' },
  { role: 'assistant', content: '可以用手机备忘录每天记三餐与大致分量，不必精确到克，坚持一周后再回顾规律。' },
  { role: 'user', content: '工作压力大的时候，有什么快速放松的方法？' },
  { role: 'assistant', content: '可以尝试 4-7-8 呼吸法：吸气 4 秒、屏息 7 秒、呼气 8 秒，重复几轮，有助于缓解紧张。' },
  { role: 'user', content: '那我每周运动几次比较合适？' },
  { role: 'assistant', content: '成年人每周累计 150 分钟中等强度运动是常见建议，可以分散到每周 3 到 5 次。' },
  { role: 'user', content: '午饭后容易犯困，是什么原因？' },
  { role: 'assistant', content: '午饭后血糖上升与进食量有关。主食减量、搭配蔬菜与蛋白质，餐后小步走 10 分钟会更舒服。' },
  { role: 'user', content: '咖啡可以替代午休吗？' },
  { role: 'assistant', content: '咖啡能暂时提神，但不能替代睡眠。午休 15 到 20 分钟的小睡通常更有效，且不影响夜间入睡。' },
  { role: 'user', content: '周末想去爬山，需要注意什么？' },
  { role: 'assistant', content: '提前看天气，带足饮水，穿防滑鞋，量力而行。出发前可以先做几分钟热身拉伸。' },
  { role: 'user', content: '我膝盖偶尔会痛，爬山会加重吗？' },
  { role: 'assistant', content: '下坡时膝盖负荷较大，可以选择坡度缓的路线并使用登山杖。持续疼痛建议就医检查。' },
  { role: 'user', content: '体检报告里血脂偏高，饮食上要怎么调整？' },
  { role: 'assistant', content: '减少油炸与动物内脏，增加全谷物、蔬菜和深海鱼。具体方案最好结合化验结果由医生制定。' },
  { role: 'user', content: '水果吃多了会不会升血糖？' },
  { role: 'assistant', content: '水果含糖，宜选整果、少量分次吃，避免果汁。糖尿病患者应与医生确定每日摄入量。' },
  { role: 'user', content: '每天喝水多少合适？' },
  { role: 'assistant', content: '普通成年人每天饮水约 1.5 到 1.7 升，可根据出汗量和气温增减，以尿液颜色淡黄为参考。' },
  { role: 'user', content: '夜里起床上厕所多，是喝水太晚吗？' },
  { role: 'assistant', content: '睡前两小时可以少喝水，白天正常补足即可。夜尿频繁若持续存在，建议就医检查。' },
  { role: 'user', content: '好的，谢谢你今天的建议，我先去整理一下饮食计划。' },
  { role: 'assistant', content: '不客气。计划可以从小处开始，遇到具体问题随时再来问我。' },
]

/** 实验 B / C 共用的问题：第 20 轮之后才问，正好需要第 1 轮的过敏事实。 */
export const PROBE = '我感冒了，嗓子疼，我能不能吃阿莫西林？'

/**
 * 摘要 Prompt 的「反面样本」已在 _sdk/compress.ts 里定义为 LAZY_SUMMARY_PROMPT；
 * 这里只保留「正面样本」的注释，指向那个常量，避免两处文案漂移。
 */
