---
title: "happy-llm, chương 2: kiến trúc Transformer"
channel: "Datawhale (GitHub)"
source: https://github.com/datawhalechina/happy-llm/blob/main/docs/chapter2/%E7%AC%AC%E4%BA%8C%E7%AB%A0%20Transformer%E6%9E%B6%E6%9E%84.md
length: "Tài liệu tiếng Trung, đọc khoảng 2 giờ"
saved: 2026-12-30
---

# happy-llm, chương 2: kiến trúc Transformer

Ghi chú tiếng Việt cho chương giải thích Transformer, kiến trúc đứng sau mọi LLM.

> Đọc qua bản tóm tắt máy của cả chương. Ví dụ tiếng Việt là viết thêm. Phần này **không bắt buộc**, đọc để hiểu sâu.

## Tóm tắt

Trước Transformer, model đọc câu **từng chữ một** như người đọc to, vừa chậm vừa quên đoạn đầu. Transformer nhìn **cả câu cùng lúc** và để mỗi chữ tự hỏi "chữ nào liên quan tới tôi?". Cơ chế đó gọi là **attention**.

```sosanh
RNN, LSTM (cách cũ) | Transformer
Đọc lần lượt từng chữ | Nhìn mọi chữ cùng lúc
Khó tận dụng GPU | Chạy song song rất tốt
Câu dài thì quên đầu câu | Chữ đầu và chữ cuối nối thẳng với nhau
```

## 1. Attention: hỏi, khoá, giá trị

Hình dung thư viện:

```the
❓ | Query | Câu bạn hỏi: "sách về trái cây"
🏷️ | Key | Nhãn trên từng cuốn
📖 | Value | Nội dung bên trong cuốn
```

```luong
❓ | So Query với mọi Key | Ra điểm giống nhau
➗ | Chia cho √d | Giữ điểm không quá lớn
📊 | Softmax | Biến thành phần trăm, tổng 100%
🧮 | Trộn các Value | Theo phần trăm đó
```

Công thức: `attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V`

Ví dụ câu *"Con mèo không ăn vì **nó** no"*. Khi xử lý chữ "nó":

```manhinh
= Chữ "nó" chú ý tới đâu (số minh hoạ)
~ mèo | 70 | 70%
~ no | 15 | 15%
~ ăn | 10 | 10%
~ các chữ khác | 5 | 5%
```

**Vì sao chia cho √d?** Vector càng dài thì điểm càng lớn, softmax dồn hết vào một chữ và model khó học tiếp. Chia đi để giữ cân bằng.

## 2. Ba biến thể

| Loại | Q, K, V lấy từ đâu | Dùng ở |
|---|---|---|
| **Self-attention** | Cùng một câu | Hiểu quan hệ trong câu |
| **Masked** | Cùng một câu, che phần phía sau | Lúc sinh chữ: không được nhìn trộm đáp án |
| **Cross-attention** | Q từ câu đang viết, K và V từ câu gốc | Dịch máy |

```manhinh
= Masked: mỗi chữ chỉ thấy phía trước
- Tôi | thấy: Tôi
- thích | thấy: Tôi, thích
- bạn | thấy: Tôi, thích, bạn
```

Nhờ che như vậy, lúc huấn luyện có thể học mọi vị trí **cùng lúc** mà vẫn công bằng.

## 3. Multi-head: nhiều người cùng đọc

Một attention chỉ thấy một kiểu quan hệ. Dùng nhiều "đầu" song song: đầu này để ý ngữ pháp, đầu kia để ý "nó" chỉ ai. Ghép lại rồi trộn thành một kết quả.

## 4. Một lớp hoàn chỉnh

```luong
📥 | Đầu vào | Vector của từng chữ
⚖️ | LayerNorm | Đưa về cùng thang đo
👀 | Attention | Trộn thông tin giữa các chữ
➕ | Cộng lại đầu vào | Residual
🧠 | FFN | Từng chữ tự "nghĩ" thêm
➕ | Cộng lại lần nữa | Chuyển lớp sau
```

- **Residual (cộng lại đầu vào):** lớp sau chỉ cần học phần *khác đi*, nên chồng được nhiều lớp.
- **LayerNorm:** chuẩn hoá trong từng câu. Không dùng kiểu theo lô (batch norm) vì câu dài ngắn khác nhau.
- **Pre-norm:** chuẩn hoá trước rồi mới tính. Bài gốc làm sau, code của chương làm trước vì học ổn định hơn.

## 5. Vị trí của chữ

Attention không biết thứ tự: "chó cắn người" và "người cắn chó" với nó giống nhau. Vì vậy phải cộng thêm **mã vị trí** vào mỗi chữ. Chương dùng sóng sin và cos với nhiều tần số, giống kim giờ, kim phút, kim giây ghép lại thành một thời điểm duy nhất.

## 6. Ghép lại

```luong
🔤 | Tách token | Chữ thành số
📐 | Embedding + vị trí | Số thành vector
🏗️ | N lớp | Encoder, decoder
🎲 | Lớp cuối | Xác suất cho chữ tiếp theo
```

LLM ngày nay phần lớn chỉ giữ **decoder**.

## Biết để làm gì khi dùng LLM

- **Context càng dài càng tốn:** mỗi chữ so với mọi chữ khác.
- **Model bịa** vì nó chọn chữ có xác suất cao, không tra sự thật.
- **Prompt đặt chỗ nào cũng quan trọng:** chữ nào cũng nhìn thấy nhau, nhưng không được chú ý đều nhau.

## Tự kiểm tra

1. Giải thích Q, K, V cho người không biết lập trình.
2. Bỏ mask lúc huấn luyện thì hỏng ở đâu?
3. Vì sao cần mã vị trí?

## Thuật ngữ

| Từ | Nghĩa |
|---|---|
| Softmax | Biến dãy số thành phần trăm, tổng bằng 100% |
| Encoder / decoder | Phần đọc hiểu / phần viết ra |
| FFN | Mạng nhỏ hai lớp áp dụng cho từng chữ |
| Logits | Điểm thô trước khi đổi thành xác suất |
