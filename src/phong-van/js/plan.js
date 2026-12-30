/* Dữ liệu plan: sửa trực tiếp, xem README */
window.PLAN=`
@ 2026-12-24
## core Core Java, OOP, Collections
* \`equals\`/\`hashCode\`, \`==\` và \`equals\` => core-1, core-0
* HashMap hoạt động bên trong thế nào => core-2
- 4 tính chất OOP, interface và abstract class => core-11, core-5, core-6
- String immutable, String Pool, StringBuilder => core-4, core-12, core-10
- ArrayList, LinkedList, HashSet, TreeMap => core-3, core-13
- Comparable và Comparator, Iterator fail-fast => core-9, core-8
@ 2026-12-25
## java8 Java 8-21
* Stream: \`map\` và \`flatMap\`, \`groupingBy\`, lazy evaluation => java8-0, java8-12, java8-1, java8-2
- Optional: \`orElse\` và \`orElseGet\` => java8-3, java8-4
- Functional interface, lambda, method reference => java8-11
- Generics: \`extends\`/\`super\` (PECS), type erasure => java8-6, java8-7
* Checked và unchecked exception, try-with-resources => java8-5, java8-9
- Record, sealed class, pattern matching, switch expression => java8-8, java8-10
@ 2026-12-26
## conc Concurrency
* \`synchronized\`, \`volatile\`, \`AtomicInteger\` => conc-0, conc-1
* \`ThreadPoolExecutor\`: core, max, queue, rejection policy => conc-2, conc-3, conc-10
- \`CompletableFuture\`, \`Callable\` và \`Runnable\` => conc-7, conc-6
* Race condition, deadlock và cách tránh => conc-0, conc-4
* \`ConcurrentHashMap\`, \`ReentrantLock\`, \`CountDownLatch\`, \`ThreadLocal\` => conc-5, conc-11, conc-12, conc-8
- Virtual thread: hợp với I/O, không giúp tác vụ nặng CPU => conc-9
## jvm JVM
* Heap, stack, metaspace => jvm-0, jvm-1
- Young/old generation, minor/full GC, G1 => jvm-2, jvm-3, jvm-4
* Memory leak, OutOfMemoryError, cách lấy heap dump => jvm-5, jvm-6
- Classloader: cơ chế ủy quyền cho lớp cha => jvm-7
@ 2026-12-27
## spring Spring Core/Boot
* IoC, DI, vì sao nên inject qua constructor => spring-0, spring-1
* Bean scope, lifecycle, singleton có thread-safe không => spring-14, spring-4, spring-2
* Auto-configuration hoạt động thế nào => spring-5
- AOP và proxy, \`@ControllerAdvice\`, profile => spring-7, spring-9, spring-12
- Filter và Interceptor => spring-8
## jpa JPA và transaction
* N+1: \`JOIN FETCH\`, \`@EntityGraph\`, batch size => jpa-0, jpa-13
* Lazy/eager, \`LazyInitializationException\` => jpa-1, jpa-2
- Trạng thái entity, dirty checking, cache cấp 1 và 2 => jpa-3, jpa-4, jpa-9
* \`@Transactional\`: propagation, rollback, lỗi tự gọi trong cùng class => jpa-10, jpa-7, jpa-5, jpa-6, jpa-16, jpa-15
- Optimistic lock (\`@Version\`) và pessimistic lock => jpa-8
## sql SQL
- JOIN, \`GROUP BY\`/\`HAVING\`, window function => sql-10, sql-4, sql-8
* Index B-tree, composite index, khi nào index không được dùng => sql-1, sql-3, sql-2
- Đọc \`EXPLAIN\` => sql-13, sql-0
* ACID, 4 isolation level, deadlock => sql-5, sql-6, sql-9
- Phân trang bằng offset và keyset => sql-7
@ 2026-12-28
## rest REST và Security
* PUT, PATCH, POST, tính idempotent => rest-0, rest-1
* Status code: 400, 401 và 403, 404, 409, 500 => rest-3, rest-2
- Validation, versioning, định dạng lỗi chung => spring-11, rest-15, spring-9
* Security filter chain, luồng đăng nhập bằng JWT => rest-14, rest-4, rest-5
* Access và refresh token, cách thu hồi JWT => rest-10, rest-6, rest-12
- OAuth2 authorization code, CORS, CSRF, BCrypt => rest-9, rest-7, rest-8
@ 2026-12-29
## test Testing, Docker, CI/CD
* Unit test và integration test => test-0
* Mockito: \`@Mock\`, \`@InjectMocks\`, \`when\`, \`verify\`, mock và spy => test-1, test-2
- \`@SpringBootTest\`, \`@WebMvcTest\`, \`@DataJpaTest\`, Testcontainers => test-3, test-5, test-4
- Dockerfile multi-stage, image và container, docker-compose => test-7, test-6, test-11
- Pipeline: build, test, quét code, deploy => test-9, test-10
- Git: merge và rebase, xử lý conflict => test-8, test-12
@ 2026-12-30
## mq Redis và Kafka
* Cache-aside, TTL, khi nào xóa cache => mq-0, mq-13
- Cache penetration, breakdown, avalanche => mq-1
- Distributed lock bằng Redis => mq-2
* Topic, partition, offset, consumer group => mq-4, mq-14, mq-12
* At-least-once và cách chống xử lý trùng => mq-6, mq-7
- Thứ tự message theo key, retry, dead letter topic => mq-5, mq-8
@ 2026-12-31
## micro Microservices
* Ưu, nhược điểm so với monolith => micro-0
- API Gateway, service discovery, config tập trung => micro-1, micro-12, spring-12
- Gọi đồng bộ và bất đồng bộ => micro-2
* Timeout, retry, circuit breaker (Resilience4j) => micro-10, micro-4, micro-3
* Saga, Outbox, eventual consistency => micro-5, micro-6, micro-7, micro-13
- Log tập trung, trace ID => micro-8, micro-11, prod-5
@ 2027-01-01
## solid SOLID và design pattern
* SOLID: mỗi nguyên tắc một ví dụ từ code của mình => solid-0, solid-3
* Singleton, Factory, Strategy, Builder, Proxy => solid-2, solid-4, solid-1, solid-5
- Observer, Template Method => solid-10
- Pattern nào đang có sẵn trong Spring => solid-6, solid-9
- Code smell, cách refactor => solid-8, solid-7
@ 2027-01-02
## star Sáng: kể dự án
* Bản giới thiệu 2 phút, sơ đồ kiến trúc => work-0
* 4 chuyện STAR: bug khó, tối ưu hiệu năng, bất đồng ý kiến, trễ deadline => work-1, work-6, work-7, prod-0
## work Dự án và tình huống
* Workflow phê duyệt, hai người cùng duyệt, bấm gửi hai lần => work-2, work-3, work-5
* Trễ deadline, yêu cầu mơ hồ, bất đồng với leader => work-7, work-8, work-6
## mock1 Chiều: phỏng vấn thử 1
* 45 phút: 10 phút dự án, 35 phút lý thuyết
- Tối: chấm từng câu: tốt, ấp úng, không biết
@ 2027-01-03
## weak1 Sáng: vá phần yếu
* Học lại các câu "không biết"
## design Chiều: system design
- Bài tập 1: rút gọn link => design-2
- Bài tập 2: đặt vé/đặt hàng => design-1
* Trình bày theo thứ tự: yêu cầu, API, database, sơ đồ, điểm nghẽn => design-0
* Chống bán trùng, cache, load balancer, read replica => design-1, design-8, design-4, mq-0
@ 2027-01-04
## prod Vá phần yếu và tình huống production
* Học lại các câu "ấp úng"
- API chậm => prod-0
- CPU cao => prod-1
- Hết connection pool => prod-2
## ext Gọi API hệ thống ngoài
* Timeout, retry, thanh toán không rõ kết quả => ext-1, ext-2, ext-0
* Webhook gọi trùng, đối tác chậm hoặc sập => ext-8, ext-3, ext-6
- Đồng bộ dữ liệu, đối soát hai bên => ext-13, ext-14
@ 2027-01-05
## mock2 Phỏng vấn thử 2
* Làm một lượt câu hỏi mới
* Hỏi lại các câu từng sai
@ 2027-01-06
## all Tổng ôn
* Ôn các mục hay hỏi, trả lời thành tiếng mỗi câu 1-2 phút
## hr Câu hỏi nhân sự
* Giới thiệu bản thân, vì sao chuyển việc => hr-0, hr-1
- Lương mong muốn, điểm yếu, câu hỏi cho công ty => hr-3, hr-2, hr-5
@ 2027-01-07
## last Ôn nhẹ
- Đọc lại CV và JD => hr-0
- Chuẩn bị 3-5 câu hỏi về team, quy trình, kỳ vọng sau thử việc => hr-5
`;
