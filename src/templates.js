/* Wind Planner — môn học mẫu. Hộp "Môn học mới" có nút điền sẵn tên, mô tả và danh sách từ đây; người dùng xem, sửa rồi mới lưu.
   outline theo cú pháp của Core.parseOutline: dòng thường = nhiệm vụ, dòng "-" = buổi học. */
(function (root) {
  "use strict";
  const list = [{
    id: "aie",
    name: "AI Engineer (AIE)",
    title: "AI Engineer (AIE)",
    desc: "7 chặng, khoảng 24 tuần. Hết chặng 3 đủ minh chứng AIA-Dev, hết chặng 7 đủ hồ sơ AIE. Chỉ qua chặng khi sản phẩm chạy được.",
    priority: 1,
    outline: `Chặng 1, tuần 1: Python cho người biết Java
- Xem: Lập trình Python cơ bản, Howkteam
- Nắm và ghi chú: list, dict, comprehension thay cho Stream; Hàm, class, type hint; venv, pip, quản lý thư viện; Đọc ghi file, gọi HTTP, xử lý exception
- Bài tập: Viết script đọc file CSV, gom dữ liệu vào dict và in tổng theo nhóm.
Chặng 1, tuần 1: LLM hoạt động thế nào
- Xem: Deep Dive into LLMs like ChatGPT, Andrej Karpathy; How I use LLMs, Andrej Karpathy
- Nắm và ghi chú: Token và cách tính chi phí; Context window và giới hạn của nó; Vì sao model bịa thông tin (hallucination); Temperature ảnh hưởng gì đến kết quả
- Bài tập: Hỏi cùng một câu 5 lần, ghi lại chỗ khác nhau và giải thích.
Chặng 1, tuần 2: Gọi Claude API
- Xem: Claude Platform 101; Building with the Claude API
- Nắm và ghi chú: Messages, vai trò user và assistant; System prompt; Streaming; Timeout, retry, rate limit; Giữ API key trong biến môi trường
- Bài tập: Viết chatbot dòng lệnh nhớ được hội thoại và tự thử lại khi lỗi mạng.
Chặng 1, tuần 2: Viết prompt có hệ thống
- Xem: Building with the Claude API; How I use LLMs, Andrej Karpathy
- Nắm và ghi chú: Nêu rõ vai trò, dữ liệu vào, kết quả cần; Đưa ví dụ mẫu (few-shot); Tách dữ liệu bằng thẻ XML; So sánh phiên bản prompt trên cùng bộ dữ liệu
- Bài tập: Viết 3 phiên bản prompt cho một việc, chấm trên 10 mẫu và chọn bản tốt nhất.
Chặng 1, tuần 3: Structured output
- Xem: Building with the Claude API
- Nắm và ghi chú: JSON Schema; Kiểm tra dữ liệu bằng Pydantic; Xử lý khi thiếu trường hoặc sai kiểu
- Bài tập: Trích số hóa đơn, ngày, tổng tiền từ đoạn văn thành JSON hợp lệ.
Chặng 1, tuần 3: Đọc ảnh và PDF
- Xem: Building with the Claude API
- Nắm và ghi chú: Gửi ảnh, PDF cho model; Chất lượng ảnh ảnh hưởng độ chính xác; Đối chiếu số liệu bằng code, không tin model tuyệt đối
- Bài tập: Đọc 5 ảnh hóa đơn mẫu và so với đáp án nhập tay.
Chặng 1, sản phẩm: Tool đọc hóa đơn
- Dựng khung: Đầu vào là ảnh hoặc PDF hóa đơn mẫu. Đầu ra là file Excel gồm số hóa đơn, ngày, người bán, tiền hàng, thuế và tổng tiền.
- Đạt: Đúng ít nhất 18 trên 20 hóa đơn mẫu, có bảng kết quả từng cái
- Đạt: Báo lỗi khi tiền hàng cộng thuế khác tổng tiền
- Đạt: API key không nằm trong Git
- Viết README, lưu minh chứng
Chặng 2, tuần 4: Claude Code căn bản
- Xem: Hướng dẫn Claude Code; Cách dùng Claude Code hiệu quả từ Dev Anthropic; Claude Code 101
- Nắm và ghi chú: Cài đặt, CLAUDE.md; Plan mode; Quản lý quyền chạy lệnh; Quản lý context trong phiên dài
- Bài tập: Cho Claude Code giải thích một dự án Java cũ của bạn, kiểm tra chỗ nào nó hiểu sai.
Chặng 2, tuần 4: Viết spec trước khi giao việc
- Xem: Claude Code 101; The AI-native SDLC playbook
- Nắm và ghi chú: Mục tiêu và phạm vi; Giới hạn, điều không được làm; Tiêu chí xong có thể kiểm tra được
- Bài tập: Viết spec một trang cho app lịch.
Chặng 2, tuần 5: Test trước, code sau
- Xem: Claude Code in action
- Nắm và ghi chú: Cho AI viết test từ spec; Tự đọc lại test trước khi viết code; Không để AI sửa test cho qua
- Bài tập: Làm API tạo sự kiện theo cách test trước.
Chặng 2, tuần 5: Review code do AI viết
- Xem: Claude Code in action; The AI-native SDLC playbook
- Nắm và ghi chú: Đọc từng diff; Kiểm tra bảo mật, xử lý lỗi, trường hợp biên; Commit nhỏ, dễ quay lại
- Bài tập: Tìm ít nhất 3 vấn đề trong code AI viết và ghi vào nhật ký.
Chặng 2, tuần 5: Skill và subagent
- Xem: Introduction to agent skills; Introduction to subagents
- Nắm và ghi chú: Đóng gói quy trình lặp lại thành skill; Khi nào nên tách việc cho subagent
- Bài tập: Tạo một skill sinh CRUD Spring Boot theo chuẩn của bạn.
Chặng 2, tuần 6: Đo hiệu quả dùng AI
- Xem: The AI-native SDLC playbook
- Nắm và ghi chú: Thời gian làm có và không có AI; Số lỗi, độ phủ test; Lưu ảnh chụp, commit làm minh chứng
- Bài tập: Làm 2 chức năng tương đương, một có AI, một không, rồi lập bảng so sánh.
Chặng 2, sản phẩm: App lịch cá nhân
- Dựng khung: Backend Spring Boot có API tạo, sửa, xóa, tìm sự kiện. Chặng 3 sẽ cho agent dùng lại các API này.
- Đạt: Có spec, test tự động và README
- Đạt: Commit cho thấy phần AI viết và phần bạn sửa
- Đạt: Có bảng so sánh thời gian và số lỗi khi dùng AI
- Viết README, lưu minh chứng
Chặng 3, tuần 7: Tool calling
- Xem: Tool use with the Messages API
- Nắm và ghi chú: Khai báo tool: tên, mô tả, tham số; Nhận tool call, chạy hàm, trả kết quả; Mô tả tool rõ để model chọn đúng
- Bài tập: Cho model dùng 2 tool: xem ngày hiện tại và tìm sự kiện.
Chặng 3, tuần 7: Vòng lặp agent
- Xem: How We Build Effective Agents, Barry Zhang; Tool use with the Messages API
- Nắm và ghi chú: Suy nghĩ, gọi tool, xem kết quả, lặp lại; Giới hạn số bước và chi phí; Khi nào chỉ cần workflow cố định
- Bài tập: Tự viết vòng lặp agent dưới 150 dòng, có log từng bước.
Chặng 3, tuần 8: MCP server
- Xem: Introduction to Model Context Protocol; Build an MCP server
- Nắm và ghi chú: Tools, resources, prompts; Transport stdio và HTTP; Kiểm tra bằng MCP Inspector
- Bài tập: Viết MCP server có 2 tool và thử bằng Inspector.
Chặng 3, tuần 9: Nối MCP với app thật
- Xem: Build an MCP server; Building Agents with MCP, Mahesh Murag
- Nắm và ghi chú: Gọi API app lịch từ MCP server; Xử lý lỗi để agent hiểu và sửa; Phân quyền đọc và ghi
- Bài tập: Dùng Claude Code tạo một sự kiện qua MCP server của bạn.
Chặng 3, tuần 9: Xác nhận hành động nguy hiểm
- Xem: How We Build Effective Agents, Barry Zhang
- Nắm và ghi chú: Phân loại hành động đọc, ghi, xóa; Bắt buộc hỏi lại trước khi xóa; Chặn ở code, không chỉ dặn trong prompt
- Bài tập: Thử dụ agent xóa lịch mà không hỏi, sửa đến khi không dụ được.
Chặng 3, sản phẩm: Agent quản lý lịch
- Dựng khung: Bạn gõ "dời buổi cầu lông sang tối thứ 6", agent tự tìm sự kiện, kiểm tra trùng giờ rồi sửa.
- Đạt: Làm đúng ít nhất 12 trên 15 câu lệnh thử
- Đạt: Luôn hỏi lại trước khi xóa
- Đạt: Có log tool, tham số và kết quả từng bước
- Viết README, lưu minh chứng, mốc tuần 9: nộp minh chứng AIA-Dev
Chặng 4, tuần 10: Chia đoạn tài liệu
- Xem: Tất tần tật về RAG cơ bản trong 20 phút; Learn RAG From Scratch, freeCodeCamp
- Nắm và ghi chú: Đọc PDF, Word, HTML; Chia theo kích thước và theo cấu trúc; Lưu metadata: nguồn, trang, ngày
- Bài tập: Chia một văn bản theo 2 cách và so sánh đoạn thu được.
Chặng 4, tuần 10: Embedding và pgvector
- Xem: Tất tần tật về RAG cơ bản trong 20 phút; Learn RAG From Scratch, freeCodeCamp
- Nắm và ghi chú: Embedding biểu diễn ý nghĩa; Độ tương đồng cosine; Lưu và đánh index trong PostgreSQL
- Bài tập: Lưu 100 đoạn vào pgvector, tìm 5 đoạn gần nhất với một câu hỏi.
Chặng 4, tuần 11: Trả lời có trích nguồn
- Xem: Learn RAG From Scratch, freeCodeCamp; Building with the Claude API
- Nắm và ghi chú: Đưa đoạn tìm được vào prompt; Trích đúng đoạn, đúng trang; Nói "không biết" khi thiếu dữ liệu
- Bài tập: Hỏi 5 câu không có trong tài liệu, kiểm tra hệ thống có từ chối không.
Chặng 4, tuần 12: Hybrid search
- Xem: Hybrid Search in RAG Explained
- Nắm và ghi chú: BM25 mạnh với mã số, tên riêng; Gộp kết quả bằng Reciprocal Rank Fusion; Lọc theo metadata
- Bài tập: So sánh vector và hybrid trên 10 câu hỏi có mã số.
Chặng 4, tuần 12: Rerank và contextual retrieval
- Xem: Contextual retrieval, BM25 và rerank; Give Claude the right context
- Nắm và ghi chú: Lấy nhiều rồi xếp hạng lại; Thêm ngữ cảnh cho đoạn trước khi embedding; Đánh đổi độ trễ và chất lượng
- Bài tập: Thêm rerank, ghi lại độ chính xác và thời gian trả lời.
Chặng 4, tuần 13: Đo chất lượng RAG
- Xem: Give Claude the right context; Introduction to evals
- Nắm và ghi chú: Tách lỗi tìm kiếm và lỗi trả lời; Bộ câu hỏi có đáp án; Mỗi lần chỉ đổi một thứ
- Bài tập: Viết 30 câu hỏi có đáp án và chạy tự động.
Chặng 4, sản phẩm: Hỏi đáp tài liệu
- Dựng khung: Dùng tài liệu công khai, ví dụ văn bản về hóa đơn và thuế.
- Đạt: Mỗi câu trả lời trích đúng đoạn nguồn
- Đạt: Đúng ít nhất 24 trên 30 câu hỏi thử
- Đạt: Có bảng so sánh vector, hybrid, hybrid thêm rerank
- Viết README, lưu minh chứng
Chặng 5, tuần 14: LangGraph: state và graph
- Xem: Lập trình AI Agent từ số 0 bằng LangGraph, tập 1; Introduction to LangGraph, LangChain Academy
- Nắm và ghi chú: State, node, edge; Router và rẽ nhánh; Vẽ luồng trước khi code
- Bài tập: Làm graph 3 bước: phân loại, xử lý, tổng kết.
Chặng 5, tuần 15: Memory và checkpoint
- Xem: Introduction to LangGraph, LangChain Academy; LangGraph full course, freeCodeCamp
- Nắm và ghi chú: Nhớ ngắn hạn và dài hạn; Lưu checkpoint vào database; Chạy tiếp sau khi tắt
- Bài tập: Tắt chương trình giữa chừng rồi chạy tiếp đúng bước.
Chặng 5, tuần 15: Người duyệt (human-in-the-loop)
- Xem: Introduction to LangGraph, LangChain Academy
- Nắm và ghi chú: Dừng graph chờ duyệt; Cho người dùng sửa dữ liệu trước khi tiếp tục; Lưu ai duyệt và lúc nào
- Bài tập: Thêm bước duyệt, từ chối và sửa vào graph.
Chặng 5, tuần 16: Spring AI
- Xem: AI for Java Developers, Dan Vega
- Nắm và ghi chú: ChatClient, structured output; Tool calling bằng Java; RAG và MCP trong Spring Boot
- Bài tập: Viết lại tool đọc hóa đơn ở chặng 1 bằng Spring AI.
Chặng 5, tuần 17: Chọn kiến trúc agent
- Xem: How We Build Effective Agents, Barry Zhang
- Nắm và ghi chú: Một agent, workflow hay nhiều agent; Chi phí và độ khó khi debug; Chọn LangGraph hay Spring AI
- Bài tập: Viết nửa trang giải thích lựa chọn cho agent hóa đơn.
Chặng 5, sản phẩm: Agent xử lý hóa đơn
- Dựng khung: Nhận hóa đơn → đọc dữ liệu → kiểm tra → người duyệt → ghi vào sổ. Dùng lại tool ở chặng 1.
- Đạt: Không ghi sổ khi chưa có người duyệt
- Đạt: Tắt giữa chừng vẫn chạy tiếp đúng bước
- Đạt: Phát hiện hóa đơn trùng và sai tổng tiền
- Viết README, lưu minh chứng
Chặng 6, tuần 18: Phân tích lỗi
- Xem: Why AI evals are the hottest new skill, Hamel Husain và Shreya Shankar
- Nắm và ghi chú: Đọc log thật trước khi viết eval; Ghi chú và gom nhóm lỗi; Sửa nhóm lỗi phổ biến nhất trước
- Bài tập: Đọc 50 lượt chạy và lập bảng loại lỗi.
Chặng 6, tuần 18: Bộ eval
- Xem: Introduction to evals; Why AI evals are the hottest new skill, Hamel Husain và Shreya Shankar
- Nắm và ghi chú: Kiểm tra bằng code trước; LLM chấm điểm khi code không chấm được; Đối chiếu LLM chấm với người chấm
- Bài tập: Lập 50 trường hợp và chạy bằng một lệnh.
Chặng 6, tuần 19: Trace và chi phí
- Xem: Langfuse Walkthrough
- Nắm và ghi chú: Trace từng bước bằng Langfuse; Token, chi phí, độ trễ p95; Prompt caching, chọn model theo việc
- Bài tập: Tìm bước tốn tiền nhất và giảm chi phí mà điểm eval không giảm.
Chặng 6, tuần 20: Bảo mật agent
- Xem: Prompt Injection Explained: How AI Agents Leak Your Data
- Nắm và ghi chú: Prompt injection qua tài liệu; Cấp quyền tối thiểu cho tool; Che dữ liệu cá nhân trong log
- Bài tập: Tạo hóa đơn chứa câu lệnh giả và kiểm tra agent có làm theo không.
Chặng 6, tuần 21: Deploy và CI/CD
- Xem: Langfuse Walkthrough
- Nắm và ghi chú: Docker, biến môi trường, secret; CI chạy eval mỗi lần đổi prompt; Cảnh báo, giới hạn chi tiêu, cách rollback
- Bài tập: Deploy agent và cố ý làm lỗi để xem cảnh báo.
Chặng 6, sản phẩm: Agent hóa đơn bản production
- Dựng khung: Nâng cấp agent ở chặng 5 thành dịch vụ chạy thật.
- Đạt: Eval chạy tự động mỗi lần đổi prompt hoặc code
- Đạt: Dashboard có tỷ lệ đúng, chi phí mỗi hóa đơn, độ trễ p95
- Đạt: Câu lệnh độc hại không làm agent bỏ qua bước duyệt
- Viết README, lưu minh chứng
Chặng 7, tuần 22: Khảo sát người dùng
- Xem: Forward Deployed Engineering 101, Kevin Bai; The Dirty Secret of Forward Deployed Engineering, Natalie Meurer
- Nắm và ghi chú: Hỏi về việc họ làm, chưa nói về giải pháp; Quan sát thao tác thật; Tìm việc tốn thời gian nhất
- Bài tập: Phỏng vấn 2 đến 3 người, ví dụ người làm kế toán.
Chặng 7, tuần 22: Đề xuất giải pháp
- Xem: AI capabilities and limitations; AI Fluency for builders
- Nắm và ghi chú: Vấn đề, giải pháp, cách đo hiệu quả; Rủi ro và phương án khi AI sai; Phạm vi bản đầu tiên thật nhỏ
- Bài tập: Viết đề xuất một trang và cho người dùng góp ý.
Chặng 7, tuần 23: Bản chạy thử
- Xem: Forward Deployed Engineering 101, Kevin Bai; Lộ trình Claude FDE
- Nắm và ghi chú: Làm phần nhỏ nhất có ích; Cho người dùng thử sớm; Đo thời gian trước và sau
- Bài tập: Để người dùng tự dùng trong 3 ngày, ghi lại chỗ họ vướng.
Chặng 7, tuần 24: Portfolio và demo
- Xem: Lộ trình Claude FDE
- Nắm và ghi chú: 3 repo nổi bật có sơ đồ kiến trúc; Kết quả eval và chi phí trong README; Case study: vấn đề, cách làm, kết quả
- Bài tập: Quay demo 3 đến 5 phút và nhờ một người khác chạy thử repo.
Chặng 7, sản phẩm: Dự án capstone
- Dựng khung: Một công cụ AI giải quyết việc thật cho người dùng bạn đã phỏng vấn.
- Đạt: Có ít nhất 1 người dùng thật
- Đạt: Có số liệu trước và sau khi dùng
- Đạt: Có repo, case study và video demo
- Viết README, lưu minh chứng, mốc tuần 24: đủ hồ sơ AIE`,
  }];
  if (typeof module === "object" && module.exports) module.exports = list;
  else root.WindTemplates = list;
})(typeof self !== "undefined" ? self : this);
