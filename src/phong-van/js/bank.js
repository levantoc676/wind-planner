/* Dữ liệu bank: sửa trực tiếp, xem README */
window.BANK=`
# core
? \`==\` và \`equals()\` khác nhau thế nào?
! \`==\` với kiểu số, \`boolean\` thì so giá trị. Với object thì nó hỏi: hai biến có cùng trỏ tới một object không? ¶ \`equals()\` so nội dung, nhưng chỉ khi class đã viết lại nó (như \`String\`, \`Integer\`). Class chưa viết lại thì \`equals()\` chạy giống \`==\`. ¶ Ví dụ: hai \`new String("a")\` thì \`==\` ra \`false\`, \`equals()\` ra \`true\`.
* Vì sao override \`equals()\` thì phải override \`hashCode()\`?
! Quy tắc của Java: hai object bằng nhau thì phải có cùng \`hashCode()\`. ¶ \`HashMap\` dùng \`hashCode()\` để biết tìm ở ô nào, rồi mới dùng \`equals()\` để so trong ô đó. Quên viết \`hashCode()\` thì nó tìm nhầm ô: đã \`put\` mà \`get\` không thấy, hoặc \`HashSet\` chứa hai phần tử giống hệt nhau.
* HashMap hoạt động bên trong thế nào?
! Bên trong là một mảng, mỗi ô gọi là bucket. ¶ Khi \`put\`, Java tính \`hashCode()\` của key để chọn ô. Nhiều key rơi vào cùng ô thì xếp thành danh sách nối tiếp. ¶ Từ Java 8, một ô có từ 8 phần tử và mảng có ít nhất 64 ô thì danh sách đổi thành cây để tìm nhanh hơn. ¶ Khi số phần tử vượt 75% số ô (mặc định 16 ô) thì mảng tăng gấp đôi. Trung bình \`get\` và \`put\` là O(1).
? ArrayList và LinkedList: khi nào dùng cái nào?
! \`ArrayList\` dùng mảng: lấy theo vị trí rất nhanh, thêm cuối nhanh, chèn vào giữa chậm vì phải dời các phần tử sau. ¶ \`LinkedList\` thêm hoặc xóa ở hai đầu nhanh, nhưng lấy theo vị trí chậm và tốn bộ nhớ hơn. ¶ Thực tế gần như luôn chọn \`ArrayList\`. Cần hàng đợi thì dùng \`ArrayDeque\`.
* Vì sao String là immutable?
! Immutable nghĩa là tạo xong không sửa được. Lợi ích: ¶ 1. Nhiều biến dùng chung một chuỗi mà không sợ bị sửa (String Pool). ¶ 2. An toàn khi nhiều thread cùng đọc. ¶ 3. \`hashCode\` tính một lần rồi nhớ lại, nên làm key của \`HashMap\` rất tốt. ¶ 4. Giá trị đã kiểm tra, ví dụ đường dẫn file, không bị đổi lén. ¶ Nối chuỗi trong vòng lặp thì dùng \`StringBuilder\`.
* Interface và abstract class khác nhau thế nào?
! Một class được \`implements\` nhiều interface, nhưng chỉ \`extends\` một class. ¶ Abstract class có field lưu dữ liệu và constructor. Interface chỉ có hằng số; từ Java 8 có thêm method có sẵn code (\`default\`, \`static\`). ¶ Cách chọn: interface để nói "làm được gì", abstract class khi các lớp con dùng chung dữ liệu và code.
? Overloading và overriding khác nhau thế nào?
! Overloading: cùng tên, khác tham số, quyết định lúc compile. Overriding: lớp con viết lại method cùng chữ ký, quyết định lúc chạy theo kiểu thật của object. Method \`static\`, \`private\`, \`final\` không override được.
? Java truyền tham số theo tham trị hay tham chiếu?
! Luôn là tham trị. Với object, thứ được copy là giá trị của tham chiếu. Vì vậy sửa field bên trong object thì bên ngoài thấy, còn gán tham số sang object mới thì bên ngoài không đổi.
? \`ConcurrentModificationException\` xảy ra khi nào, tránh thế nào?
! Khi sửa cấu trúc collection trong lúc đang duyệt bằng iterator hoặc for-each, kể cả chỉ có một thread. Cách tránh: \`iterator.remove()\`, \`removeIf()\`, gom vào list khác rồi xóa, hoặc dùng collection trong \`java.util.concurrent\`.
? Comparable và Comparator khác nhau thế nào?
! \`Comparable\` nằm trong chính class, định nghĩa một thứ tự tự nhiên qua \`compareTo\`. \`Comparator\` nằm ngoài, tạo được nhiều kiểu sắp xếp, ví dụ \`Comparator.comparing(User::getAge).thenComparing(User::getName)\`.
? Làm sao tạo một class immutable?
! Khai báo class \`final\`, field \`private final\`, không có setter, gán hết trong constructor. Field là object có thể sửa (\`List\`, \`Date\`) thì copy khi nhận vào và khi trả ra, ví dụ \`List.copyOf()\`. Cần class chứa dữ liệu đơn giản thì dùng \`record\`, nhưng vẫn phải tự copy collection.
* 4 tính chất của OOP là gì?
! Đóng gói (Encapsulation): giấu dữ liệu, chỉ cho sửa qua method. Ví dụ số dư chỉ đổi qua \`withdraw()\`. ¶ Kế thừa (Inheritance): lớp con dùng lại code của lớp cha. ¶ Đa hình (Polymorphism): cùng một lời gọi, mỗi class chạy một kiểu. Ví dụ \`payment.pay()\` cho thẻ và ví điện tử. ¶ Trừu tượng (Abstraction): chỉ đưa ra việc làm được, giấu cách làm, thường bằng interface.
? \`StringBuilder\` và \`StringBuffer\` khác nhau thế nào? String Pool là gì?
! Cả hai đều nối chuỗi mà không tạo nhiều object. \`StringBuffer\` có khóa nên an toàn khi nhiều thread dùng chung nhưng chậm hơn; thực tế gần như luôn dùng \`StringBuilder\`. ¶ String Pool là nơi Java giữ các chuỗi viết sẵn trong code. Hai biến cùng viết \`"abc"\` sẽ dùng chung một object, còn \`new String("abc")\` luôn tạo object mới.
? \`HashMap\`, \`LinkedHashMap\`, \`TreeMap\` khác nhau thế nào?
! \`HashMap\`: nhanh nhất, không giữ thứ tự. ¶ \`LinkedHashMap\`: giữ thứ tự lúc thêm vào. ¶ \`TreeMap\`: luôn xếp theo key, chậm hơn một chút (O(log n)), tìm theo khoảng được. ¶ \`HashSet\`, \`LinkedHashSet\`, \`TreeSet\` cũng giống hệt như vậy, chỉ khác là không có value.
? \`final\`, \`finally\`, \`finalize\` khác nhau thế nào?
! \`final\`: biến không gán lại, method không override, class không kế thừa. ¶ \`finally\`: khối luôn chạy sau \`try/catch\`, để đóng tài nguyên. Nay nên dùng try-with-resources. ¶ \`finalize()\`: method gọi trước khi object bị dọn, không đáng tin và đã bị khuyến cáo bỏ từ Java 9.
# java8
* \`map\` và \`flatMap\` khác nhau thế nào?
! \`map\` biến mỗi phần tử thành đúng một phần tử. \`flatMap\` biến mỗi phần tử thành một stream rồi gộp phẳng lại. Ví dụ lấy mọi sản phẩm từ danh sách đơn: \`orders.stream().flatMap(o -> o.getItems().stream())\`.
? Stream "lazy" nghĩa là gì?
! Các thao tác trung gian (\`filter\`, \`map\`) chưa chạy cho tới khi gặp thao tác kết thúc (\`collect\`, \`findFirst\`). Nhờ đó có thể dừng sớm: \`findFirst\` không cần xử lý hết danh sách. Mỗi stream chỉ dùng được một lần.
? Khi nào không nên dùng parallel stream?
! Khi dữ liệu ít, khi có gọi database hoặc API, khi lambda sửa biến dùng chung, hoặc khi cần đúng thứ tự. ¶ Lý do: mọi parallel stream dùng chung một nhóm thread (\`ForkJoinPool.commonPool()\`). Một việc chậm có thể làm chậm cả phần khác của ứng dụng.
? \`orElse\` và \`orElseGet\` khác nhau thế nào?
! \`orElse(x)\` luôn tính \`x\` kể cả khi Optional có giá trị. \`orElseGet(() -> x)\` chỉ tính khi rỗng. Nếu giá trị mặc định cần gọi DB hay tạo object nặng thì dùng \`orElseGet\`.
? Nên dùng Optional ở đâu?
! Làm kiểu trả về khi kết quả có thể không có. Không nên dùng làm field, tham số method hay bọc collection (trả list rỗng là đủ). Tránh gọi \`get()\` trực tiếp; dùng \`orElseThrow\`, \`map\`, \`ifPresent\`.
? Checked và unchecked exception khác nhau thế nào?
! Checked (như \`IOException\`): compiler bắt phải \`try/catch\` hoặc khai báo \`throws\`. ¶ Unchecked là \`RuntimeException\` và các lớp con (như \`NullPointerException\`): compiler không bắt. ¶ Lỗi nghiệp vụ trong Spring thường dùng unchecked, vì code gọn và transaction tự rollback với loại này.
? PECS trong Generics là gì?
! Mẹo nhớ: Producer Extends, Consumer Super. ¶ List chỉ để lấy ra thì dùng \`List<? extends Number>\`: lấy ra chắc chắn là \`Number\`, nhưng không thêm vào được. ¶ List chỉ để thêm vào thì dùng \`List<? super Integer>\`: thêm \`Integer\` luôn được. ¶ Ví dụ có sẵn: \`Collections.copy(List<? super T> dest, List<? extends T> src)\`.
? Type erasure là gì?
! Java chỉ kiểm tra kiểu generic lúc biên dịch, sau đó xóa đi. Lúc chạy, \`List<String>\` và \`List<Integer>\` đều chỉ là \`List\`. ¶ Vì vậy không viết được \`new T()\`, không hỏi được một \`Object\` có phải \`List<String>\` hay không, và không có hai method chỉ khác nhau ở phần trong \`< >\`.
? Record khác class thường thế nào?
! Record là cách viết ngắn cho class chỉ chứa dữ liệu. Java tự sinh constructor, hàm lấy giá trị, \`equals\`, \`hashCode\`, \`toString\`. Hợp làm DTO. ¶ Field không gán lại được, nhưng nếu field là \`List\` thì nội dung \`List\` vẫn sửa được, nên cần copy bằng \`List.copyOf()\`. ¶ Không dùng làm JPA entity, vì entity cần constructor rỗng và field thay đổi được.
? try-with-resources làm gì?
! Tự gọi \`close()\` cho resource implement \`AutoCloseable\` khi ra khỏi khối, kể cả khi có exception, theo thứ tự ngược lúc mở. Nếu \`close()\` cũng ném lỗi thì lỗi đó thành suppressed, không che mất lỗi gốc.
? Java 17 có gì bạn dùng thật trong dự án?
! Hay dùng nhất: \`record\` cho DTO, text block cho SQL/JSON, switch expression, pattern matching với \`instanceof\`, \`Stream.toList()\`. Sealed class dùng khi muốn giới hạn các lớp con. Chỉ nói thứ mình đã dùng và cho một ví dụ cụ thể, vì sẽ bị hỏi tiếp.
? Functional interface và lambda là gì?
! Functional interface là interface chỉ có đúng một method chưa có code. Lambda là cách viết nhanh cho method đó, ví dụ \`x -> x * 2\`. ¶ Bốn cái hay dùng: \`Function\` (nhận rồi trả), \`Predicate\` (trả đúng/sai), \`Consumer\` (nhận, không trả), \`Supplier\` (không nhận, chỉ trả). ¶ Biến bên ngoài dùng trong lambda không được gán lại. ¶ Method reference là cách viết ngắn hơn nữa: \`User::getName\` thay cho \`u -> u.getName()\`.
? Dùng \`groupingBy\` thế nào?
! Để gom nhóm, giống \`GROUP BY\` trong SQL. ¶ \`orders.stream().collect(Collectors.groupingBy(Order::getStatus))\` cho ra \`Map<Status, List<Order>>\`. ¶ Muốn đếm: \`groupingBy(Order::getStatus, Collectors.counting())\`. ¶ Dữ liệu lớn nằm ở DB thì nên gom bằng SQL, đừng tải hết về.
# conc
? Vì sao \`count++\` không an toàn khi đa luồng?
! Nó gồm 3 bước: đọc, cộng, ghi. Hai thread có thể cùng đọc một giá trị rồi ghi đè nhau, làm mất một lần tăng. Sửa bằng \`AtomicInteger\`, \`synchronized\`, hoặc \`LongAdder\` khi nhiều thread cùng ghi.
* \`volatile\` khác \`synchronized\` thế nào?
! \`volatile\`: thread này sửa biến thì thread khác thấy ngay giá trị mới. Nhưng nó không khóa, nên \`count++\` vẫn sai. Hợp với cờ dừng kiểu \`running = false\`. ¶ \`synchronized\`: mỗi lúc chỉ một thread được vào, và thread vào sau thấy giá trị mới nhất. Dùng khi phải đọc rồi sửa.
* ThreadPoolExecutor xử lý một task mới theo thứ tự nào?
! 1. Chưa đủ số thread tối thiểu (core): tạo thread mới. ¶ 2. Đủ core: cho task vào hàng đợi. ¶ 3. Hàng đợi đầy: tạo thêm thread cho tới mức tối đa (max). ¶ 4. Vẫn đầy: chạy cách xử lý từ chối, mặc định ném \`RejectedExecutionException\`. ¶ Bẫy hay hỏi: hàng đợi không giới hạn thì không bao giờ đầy, nên max không có tác dụng.
? Vì sao không nên dùng \`Executors.newFixedThreadPool\` tùy tiện?
! Queue của nó không giới hạn, task dồn lại có thể gây OutOfMemoryError. \`newCachedThreadPool\` thì không giới hạn số thread. Nên tự tạo \`ThreadPoolExecutor\` với queue có giới hạn và rejection policy rõ ràng.
? Deadlock là gì, tránh thế nào?
! Hai thread giữ khóa của nhau và chờ mãi. Tránh bằng cách luôn lấy khóa theo cùng một thứ tự, dùng \`tryLock\` có timeout, giữ khóa ngắn và không gọi code bên ngoài khi đang giữ khóa. Phát hiện bằng \`jstack\`.
? ConcurrentHashMap khác \`Collections.synchronizedMap\` thế nào?
! \`synchronizedMap\` khóa cả map: một thread làm thì các thread khác phải chờ. ¶ \`ConcurrentHashMap\` khi ghi chỉ khóa đúng ô đang sửa, còn đọc gần như không khóa, nên nhanh hơn nhiều. Nó không nhận key hoặc value \`null\`. ¶ Muốn "chưa có thì thêm" thì dùng \`computeIfAbsent\`, đừng tự viết \`if\` rồi \`put\`, vì thread khác có thể chen vào giữa.
? Callable khác Runnable thế nào?
! \`Runnable.run()\` không trả kết quả và không ném checked exception. \`Callable.call()\` trả kết quả và ném được exception; submit vào executor sẽ nhận \`Future\`.
? CompletableFuture dùng để làm gì?
! Để chạy việc ở thread khác rồi nối các bước lại. ¶ \`thenApply\`: đổi kết quả. \`thenCompose\`: gọi tiếp một việc bất đồng bộ khác. \`thenCombine\`: gộp hai kết quả. \`exceptionally\`: xử lý lỗi. ¶ Ví dụ: gọi 3 API cùng lúc rồi dùng \`allOf\` để chờ đủ. Việc gọi API hoặc DB nên truyền thread pool riêng.
? ThreadLocal là gì và rủi ro khi dùng thread pool?
! Mỗi thread giữ một bản dữ liệu riêng, ví dụ thông tin user hoặc trace ID. Thread trong pool được dùng lại, nên nếu không gọi \`remove()\` trong \`finally\` thì dữ liệu request trước lọt sang request sau và gây memory leak.
? Virtual thread giúp gì?
! Là thread rất nhẹ do JVM quản lý, chính thức từ Java 21. Lúc chờ DB hoặc API, nó nhả thread thật ra cho việc khác, nên phục vụ được rất nhiều request mà code vẫn viết tuần tự dễ đọc. ¶ Nó không làm việc tính toán nặng nhanh hơn, và vẫn phải giới hạn số connection tới DB.
? Chọn kích thước thread pool thế nào?
! Tác vụ nặng CPU: khoảng bằng số core. Tác vụ I/O: nhiều hơn, ước lượng số core × (1 + thời gian chờ / thời gian tính), rồi load test để chỉnh. Queue phải có giới hạn. Khi đầy thì chọn policy phù hợp: \`CallerRunsPolicy\` làm chậm bên gửi, \`AbortPolicy\` ném lỗi. Pool cũng không nên vượt xa số connection DB.
? \`ReentrantLock\` khác \`synchronized\` thế nào?
! \`synchronized\` gọn, tự nhả khóa khi ra khỏi khối. ¶ \`ReentrantLock\` làm được nhiều hơn: chờ có thời hạn (\`tryLock\`), cho ngắt khi đang chờ, xếp hàng công bằng. Đổi lại phải tự \`unlock()\` trong \`finally\`, quên là kẹt. ¶ Việc đơn giản dùng \`synchronized\`, cần các tính năng trên mới dùng \`ReentrantLock\`.
? \`CountDownLatch\` dùng khi nào?
! Khi một thread phải chờ N việc xong rồi mới làm tiếp. Mỗi việc xong gọi \`countDown()\`, thread chờ gọi \`await()\`. Chỉ dùng được một lần. ¶ \`CyclicBarrier\` thì các thread chờ lẫn nhau và dùng lại được. ¶ Code mới thường thay bằng \`CompletableFuture.allOf\`.
# jvm
* Heap và stack khác nhau thế nào?
! Heap dùng chung cho mọi thread, chứa object, do GC dọn. Stack riêng từng thread, chứa biến cục bộ và lời gọi method, tự giải phóng khi method kết thúc. Đệ quy quá sâu gây \`StackOverflowError\`; heap đầy gây \`OutOfMemoryError\`.
? Metaspace chứa gì?
! Chứa metadata của class, nằm ở bộ nhớ native thay cho PermGen từ Java 8. Có thể đầy khi ứng dụng sinh class động liên tục hoặc classloader không được giải phóng. Giới hạn bằng \`-XX:MaxMetaspaceSize\`.
? GC theo thế hệ hoạt động thế nào?
! Đa số object chỉ sống rất ngắn. Vì vậy JVM để object mới ở vùng young và dọn vùng này thường xuyên (minor GC). ¶ Object sống qua nhiều lần dọn thì chuyển sang vùng old. ¶ Full GC dọn toàn bộ heap và thường làm ứng dụng đứng lâu nhất, nên thấy nó chạy liên tục là dấu hiệu xấu.
? GC biết object nào là rác bằng cách nào?
! Đi từ các GC root (biến cục bộ trên stack, biến static, thread đang chạy) theo tham chiếu. Object không tới được là rác. Vì vậy hai object tham chiếu vòng vẫn được dọn nếu không root nào tới chúng.
? G1 có đặc điểm gì?
! G1 là bộ dọn rác mặc định trên máy chủ từ Java 9. ¶ Nó chia heap thành nhiều vùng nhỏ, dọn vùng nhiều rác trước, và cố giữ mỗi lần dừng quanh mục tiêu \`-XX:MaxGCPauseMillis\` (mặc định 200 ms). Đây là mục tiêu, không phải cam kết. ¶ Cần thời gian dừng cực ngắn thì xem ZGC.
? Java có GC, sao vẫn bị memory leak?
! Vì object không còn cần nhưng vẫn bị tham chiếu: collection \`static\` cứ thêm vào, cache không giới hạn, listener không gỡ, \`ThreadLocal\` không \`remove()\`, resource không đóng.
? Ứng dụng tăng RAM dần, tìm nguyên nhân thế nào?
! Xem heap còn lại sau mỗi lần full GC. Nếu mức đó cứ tăng thì nghi rò bộ nhớ. ¶ Lấy heap dump: \`jcmd <pid> GC.heap_dump file.hprof\`, mở bằng Eclipse MAT, tìm object chiếm nhiều nhất và xem ai đang giữ nó. ¶ Lưu ý: lấy heap dump làm ứng dụng đứng một lúc và file có thể chứa dữ liệu nhạy cảm. Nên bật sẵn \`-XX:+HeapDumpOnOutOfMemoryError\`.
? Classloader ủy quyền cho lớp cha nghĩa là gì?
! Classloader là phần nạp class vào JVM. Khi cần một class, nó hỏi lớp cha trước, cha không có thì mới tự nạp (thứ tự: Application → Platform → Bootstrap). ¶ Nhờ vậy không ai thay được class gốc như \`java.lang.String\` bằng bản giả, và một class không bị nạp nhiều lần.
# spring
* IoC và DI là gì?
! IoC: mình không tự \`new\` object, Spring tạo và quản lý giúp. ¶ DI là cách làm điều đó: class cần gì thì Spring đưa vào, ví dụ qua constructor. ¶ Lợi ích: các class ít dính chặt vào nhau, dễ thay bản khác, dễ đưa đồ giả (mock) vào khi test.
* Vì sao nên inject qua constructor?
! 1. Field để \`final\` được. ¶ 2. Tạo xong là đủ đồ dùng, không bị \`null\`. ¶ 3. Viết test chỉ cần \`new\` rồi truyền mock vào. ¶ 4. Constructor dài quá là dấu hiệu class làm quá nhiều việc. ¶ 5. Hai bean cần lẫn nhau (phụ thuộc vòng) sẽ báo lỗi ngay lúc khởi động.
* Bean singleton có thread-safe không?
! Không tự động. Spring chỉ tạo một object, mọi request dùng chung nó. ¶ An toàn khi bean không lưu dữ liệu thay đổi được, như đa số service. ¶ Lỗi hay gặp: lưu thông tin của request vào field, làm dữ liệu người này lẫn sang người khác. Hãy để trong biến cục bộ hoặc truyền qua tham số.
? Hai bean cùng kiểu thì Spring chọn bean nào?
! Ưu tiên \`@Qualifier\` chỉ rõ tên, rồi \`@Primary\`, rồi tới tên field/tham số trùng tên bean. Không phân biệt được thì ném \`NoUniqueBeanDefinitionException\`. Cũng có thể inject \`List\` hoặc \`Map\` để lấy tất cả.
? Vòng đời của một bean?
! 1. Tạo object. ¶ 2. Đưa dependency vào. ¶ 3. Chạy \`@PostConstruct\` (chỗ để khởi tạo thêm). ¶ 4. Spring bọc proxy nếu bean có \`@Transactional\`, \`@Async\`... ¶ 5. Dùng. ¶ 6. Tắt ứng dụng thì chạy \`@PreDestroy\` để dọn dẹp. ¶ Hỏi sâu hơn: \`BeanPostProcessor\` chạy trước và sau bước 3, proxy thường được tạo ở lần sau.
? Auto-configuration của Spring Boot hoạt động thế nào?
! \`@SpringBootApplication\` có chứa \`@EnableAutoConfiguration\`. Khi khởi động, Spring Boot đọc danh sách cấu hình có sẵn (file \`AutoConfiguration.imports\` trong thư viện) rồi xét điều kiện. ¶ Ví dụ: \`@ConditionalOnClass\` là có thư viện này thì mới bật; \`@ConditionalOnMissingBean\` là bạn chưa tự tạo bean thì mới tạo giúp. ¶ Vì vậy chỉ cần thêm thư viện là chạy, và mình tự khai báo bean thì bản mặc định nhường.
? \`@Component\`, \`@Service\`, \`@Repository\` khác nhau thế nào?
! Đều đăng ký bean. \`@Service\` chủ yếu thể hiện vai trò tầng nghiệp vụ. \`@Repository\` còn giúp chuyển lỗi của tầng dữ liệu thành \`DataAccessException\`. \`@Controller\` đánh dấu lớp nhận request web.
? AOP trong Spring hoạt động ra sao?
! AOP giúp chạy thêm code trước hoặc sau method mà không sửa method đó, ví dụ mở transaction hay ghi log. ¶ Spring làm bằng proxy: một lớp bọc ngoài bean. Lời gọi từ ngoài đi qua lớp bọc nên \`@Transactional\`, \`@Cacheable\`, \`@Async\` mới chạy. ¶ Method gọi method khác trong cùng class thì không qua lớp bọc, nên các annotation này không có tác dụng.
? Filter và Interceptor khác nhau thế nào?
! Filter thuộc Servlet, chạy trước khi request vào Spring MVC. Spring Security dùng filter. ¶ Interceptor thuộc Spring MVC, chạy ngay trước và sau controller, và biết method nào sắp xử lý. ¶ Cách chọn: xác thực dùng filter; đo thời gian chạy của controller dùng interceptor.
? Xử lý lỗi chung cho API thế nào?
! Dùng \`@RestControllerAdvice\` với các \`@ExceptionHandler\`, trả về một định dạng lỗi thống nhất kèm status phù hợp. Log chi tiết ở server, không trả stack trace cho client. Spring 6 có sẵn \`ProblemDetail\`.
? \`@Bean\` khác \`@Component\` thế nào?
! \`@Component\` đặt trên class của mình, Spring tự quét. \`@Bean\` đặt trên method trong class \`@Configuration\`, mình tự tạo object. Dùng \`@Bean\` cho class của thư viện không sửa được, ví dụ \`ObjectMapper\`, hoặc khi cần logic lúc khởi tạo.
? Validate request trong Spring thế nào?
! Đặt \`@NotNull\`, \`@Size\`, \`@Email\` trên DTO và \`@Valid\` ở tham số controller. Lỗi ném \`MethodArgumentNotValidException\`, bắt ở \`@RestControllerAdvice\` và trả 400 kèm lỗi từng field. Quy tắc cần tra DB, ví dụ email đã tồn tại, thì kiểm tra ở service.
? Quản lý cấu hình và secret theo môi trường thế nào?
! Cấu hình chung để trong \`application.yml\`, khác biệt theo môi trường để ở profile hoặc biến môi trường. Gom nhóm bằng \`@ConfigurationProperties\`. Secret không commit vào Git; lấy từ biến môi trường, Kubernetes Secret hoặc Vault. Lỡ commit thì phải đổi secret ngay, xóa commit là chưa đủ.
? \`@Async\` và \`@Scheduled\` cần lưu ý gì khi chạy nhiều instance?
! \`@Scheduled\` chạy trên mọi instance nên job bị lặp; dùng ShedLock hoặc Quartz cluster, và viết job idempotent. \`@Async\` đi qua proxy nên tự gọi trong cùng class không có tác dụng; nên cấu hình thread pool riêng. Task nằm trong bộ nhớ nên app restart là mất, việc quan trọng thì đưa vào queue.
? Các scope của bean trong Spring?
! \`singleton\` (mặc định): cả ứng dụng một object. ¶ \`prototype\`: mỗi lần xin là một object mới, Spring không lo dọn. ¶ \`request\`, \`session\`: mỗi request hoặc mỗi phiên một object, chỉ có ở web. ¶ Câu hỏi xoáy: đưa bean \`prototype\` vào bean \`singleton\` thì nó chỉ được tạo một lần. Muốn mới mỗi lần thì dùng \`ObjectProvider\`.
# jpa
* N+1 query là gì, sửa thế nào?
! Ví dụ: 1 query lấy 100 đơn hàng, rồi mỗi đơn lại thêm 1 query lấy khách. Tổng 101 query. ¶ Phát hiện: bật log SQL và thấy cùng một câu lặp lại nhiều lần. ¶ Sửa: \`JOIN FETCH\` hoặc \`@EntityGraph\` để lấy một lần; \`default_batch_fetch_size\` để gom nhiều ID vào một query; hoặc query thẳng ra DTO. ¶ Lưu ý: đổi sang EAGER không chữa được N+1.
* LazyInitializationException xảy ra khi nào?
! Khi đọc dữ liệu lazy (chưa tải) mà session với DB đã đóng, ví dụ đổi entity ra JSON sau khi service chạy xong. ¶ Cách sửa: lấy đủ dữ liệu trong service (\`JOIN FETCH\`, \`@EntityGraph\`) rồi trả DTO. Đừng chuyển hết sang EAGER. ¶ Câu hỏi xoáy: Spring Boot mặc định bật \`spring.jpa.open-in-view\`, giữ session tới hết request nên có thể không thấy lỗi, nhưng lại giữ connection lâu và giấu N+1. Nhiều dự án tắt nó đi.
? Kiểu fetch mặc định của các quan hệ JPA?
! Quan hệ tới một object (\`@ManyToOne\`, \`@OneToOne\`): mặc định EAGER, tải luôn. ¶ Quan hệ tới nhiều object (\`@OneToMany\`, \`@ManyToMany\`): mặc định LAZY, dùng tới mới tải. ¶ Nên đặt LAZY hết rồi tải thêm khi cần. Riêng \`@OneToOne\` ở phía có \`mappedBy\` thường vẫn bị tải ngay dù đã đặt LAZY.
? Entity có những trạng thái nào?
! Transient: mới \`new\`, Hibernate chưa biết. ¶ Managed: đang được Hibernate theo dõi, sửa field là tự lưu khi commit. ¶ Detached: từng được theo dõi nhưng session đã đóng, sửa không tự lưu nữa. ¶ Removed: đã đánh dấu xóa, chờ xóa trong DB.
? Dirty checking là gì?
! Hibernate nhớ giá trị lúc tải entity. Trước khi commit, nó so lại, thấy khác thì tự chạy \`UPDATE\`. Vì vậy trong transaction, sửa entity xong không cần gọi \`save()\`. ¶ Câu hỏi xoáy: mặc định câu \`UPDATE\` ghi tất cả các cột, không chỉ cột đã đổi. Muốn chỉ ghi cột đã đổi thì thêm \`@DynamicUpdate\`.
? Ném checked exception thì transaction có rollback không?
! Mặc định là không. Spring chỉ rollback với \`RuntimeException\` và \`Error\`. Muốn rollback với checked exception thì dùng \`@Transactional(rollbackFor = Exception.class)\`.
? Vì sao \`@Transactional\` không chạy khi tự gọi trong cùng class?
! Vì \`this.method()\` không đi qua proxy của Spring. Sửa bằng cách tách method sang bean khác, hoặc dùng \`TransactionTemplate\`. Method \`private\` cũng không có tác dụng.
? REQUIRED và REQUIRES_NEW khác nhau thế nào?
! \`REQUIRED\` (mặc định): đang có transaction thì dùng chung, chưa có thì mở mới. ¶ \`REQUIRES_NEW\`: tạm dừng transaction cũ, mở cái mới và commit riêng. Ví dụ: nghiệp vụ lỗi vẫn muốn lưu lịch sử thao tác. ¶ Cẩn thận: nó cần thêm một connection trong khi cái cũ vẫn bị giữ, dùng nhiều dễ hết pool. Method phải nằm ở bean khác mới có tác dụng.
* Optimistic và pessimistic lock khác nhau thế nào?
! Optimistic (tin là ít đụng nhau): không khóa, chỉ thêm cột \`@Version\`. Lúc lưu mà version đã đổi thì báo lỗi, người dùng tải lại hoặc thử lại. ¶ Pessimistic (tin là hay đụng nhau): khóa dòng ngay khi đọc bằng \`SELECT ... FOR UPDATE\`, người khác phải chờ, có thể deadlock. ¶ Cách chọn: sửa hồ sơ, duyệt đơn thì optimistic; trừ kho món hàng rất nhiều người mua thì pessimistic hoặc update kèm điều kiện.
? Cache cấp 1 và cấp 2 của Hibernate?
! Cấp 1: riêng từng session, luôn bật. Trong một transaction, tìm cùng một ID hai lần thì chỉ query một lần. ¶ Cấp 2: dùng chung cho cả ứng dụng, phải tự bật và chọn thư viện. Hợp với dữ liệu đọc nhiều, ít đổi như danh mục.
* \`@Transactional\` hoạt động thế nào? Khi nào không có tác dụng?
! Spring bọc bean bằng proxy: mở transaction trước method, chạy xong thì commit, gặp \`RuntimeException\` hoặc \`Error\` thì rollback. ¶ Không có tác dụng khi: ¶ 1. Method tự gọi method khác trong cùng class. ¶ 2. Method \`private\`. ¶ 3. Object do mình tự \`new\`, không phải bean. ¶ Vẫn chạy nhưng không như ý: bắt lỗi rồi bỏ qua nên không rollback; ném checked exception nên không rollback; việc chạy ở thread khác không nằm trong transaction này.
? \`cascade\` và \`orphanRemoval\` khác nhau thế nào?
! \`cascade\` lan thao tác từ cha sang con, ví dụ lưu hoặc xóa cha thì lưu hoặc xóa con. \`orphanRemoval\` xóa con khi nó bị gỡ khỏi collection của cha, dù cha vẫn còn. Tránh \`CascadeType.REMOVE\` với \`@ManyToMany\`, vì có thể xóa cả dữ liệu đang được nơi khác dùng.
? Vì sao dùng QueryDSL thay vì JPQL hoặc Specification?
! Hợp với màn hình tìm kiếm có nhiều ô lọc tùy chọn: ô nào có nhập thì ghép thêm điều kiện. Viết sai tên field là lỗi ngay lúc biên dịch. ¶ JPQL là chuỗi nên khó ghép và chạy mới biết sai. Specification ghép được nhưng dài dòng khi join nhiều. ¶ Đổi lại phải sinh thêm Q-class khi build. Query đơn giản thì \`@Query\` là đủ. ¶ Nên biết: bản QueryDSL gốc đã lâu không cập nhật, nhiều dự án chuyển sang bản do OpenFeign duy trì.
? Fetch join collection kèm phân trang gặp vấn đề gì?
! Một đơn có 5 món thì join ra 5 dòng, nên DB không thể cắt đúng "20 đơn mỗi trang". Hibernate phải tải hết về rồi mới cắt trong bộ nhớ, dữ liệu lớn dễ hết RAM. ¶ Cách sửa: query 1 phân trang chỉ lấy ID, query 2 fetch join theo các ID đó. Hoặc để lazy kèm \`@BatchSize\`.
? Insert hàng chục nghìn bản ghi thế nào cho nhanh?
! 1. Bật \`hibernate.jdbc.batch_size\` để gửi nhiều dòng một lần. ¶ 2. Cứ mỗi lô thì \`flush()\` và \`clear()\` cho đỡ tốn RAM. ¶ 3. ID kiểu \`IDENTITY\` (tự tăng) làm Hibernate không gộp được; PostgreSQL nên dùng \`SEQUENCE\`. ¶ 4. MySQL thêm \`rewriteBatchedStatements=true\` vào URL kết nối. ¶ Dữ liệu rất lớn thì bỏ Hibernate, dùng \`JdbcTemplate.batchUpdate\`, \`COPY\` hoặc \`LOAD DATA\`.
? \`@Transactional(readOnly = true)\` để làm gì?
! Báo rằng method chỉ đọc. Hibernate không phải theo dõi thay đổi nên nhẹ hơn, và lỡ sửa entity cũng không tự lưu. Một số hệ thống dựa vào nó để đọc từ DB bản sao. ¶ Nó là gợi ý để tối ưu, đừng xem như lớp bảo vệ chắc chắn chống ghi. ¶ Hay đặt ở class, rồi method nào ghi thì đặt lại \`@Transactional\`.
? Đã bắt exception rồi sao transaction vẫn rollback?
! Method A gọi method B ở bean khác, cả hai dùng chung một transaction (\`REQUIRED\`). B ném \`RuntimeException\` thì Spring đã đánh dấu transaction này phải rollback. A có \`catch\` cũng không gỡ được, tới lúc commit sẽ gặp \`UnexpectedRollbackException\`. ¶ Cách sửa: B chạy riêng bằng \`REQUIRES_NEW\`, hoặc bắt lỗi ngay bên trong B.
# sql
* Query chạy 10 giây, bạn xử lý theo thứ tự nào?
! 1. Lấy đúng câu SQL và tham số thật. ¶ 2. Chạy \`EXPLAIN\` xem có quét cả bảng không. \`EXPLAIN ANALYZE\` cho số thật nhưng nó chạy câu lệnh luôn, cẩn thận với \`UPDATE\`, \`DELETE\`. ¶ 3. Kiểm tra index ở cột lọc, join, sắp xếp. ¶ 4. Viết lại: chỉ lấy cột cần, bỏ hàm bọc quanh cột. ¶ 5. Xem có đang chờ khóa không. ¶ 6. Sau cùng mới nghĩ tới cache hay chia bảng. Mỗi bước sửa xong đo lại.
? Index giúp nhanh hơn bằng cách nào, có hại gì?
! Giống mục lục sách: dữ liệu được xếp sẵn theo thứ tự (dạng cây B-tree) nên tìm nhanh, không phải lật cả bảng. Nó cũng giúp tìm theo khoảng và sắp xếp. ¶ Cái giá: tốn thêm dung lượng, và mỗi lần thêm, sửa, xóa phải cập nhật cả index. Vì vậy không đánh index mọi cột.
* Khi nào index không được dùng?
! 1. Bọc hàm quanh cột: \`YEAR(created_at) = 2026\`. Hãy đổi thành khoảng ngày. ¶ 2. \`LIKE '%abc'\` bắt đầu bằng \`%\`. ¶ 3. So sánh khác kiểu, ví dụ cột chữ so với số. ¶ 4. Index \`(a, b)\` nhưng chỉ lọc theo \`b\`. ¶ 5. Điều kiện lấy ra phần lớn bảng, DB thấy quét hết còn nhanh hơn.
? Composite index \`(a, b, c)\` dùng được cho điều kiện nào?
! Giống danh bạ xếp theo họ, rồi tên đệm, rồi tên: phải biết họ mới tra nhanh được. Index này dùng tốt cho \`a\`; \`a, b\`; \`a, b, c\`. Chỉ lọc \`b\` hoặc \`c\` thì thường không dùng tốt. ¶ Nếu \`a\` là điều kiện khoảng (\`a > 5\`) thì \`b\`, \`c\` phía sau ít giúp được. Vì vậy đặt cột so sánh bằng trước, cột khoảng sau.
? WHERE và HAVING khác nhau thế nào?
! \`WHERE\` lọc từng dòng trước khi nhóm; \`HAVING\` lọc nhóm sau \`GROUP BY\` và dùng được hàm như \`COUNT(*) > 5\`. Lọc được ở \`WHERE\` thì nên lọc ở đó để giảm dữ liệu cần nhóm.
* ACID là gì?
! Bốn tính chất của transaction, lấy ví dụ chuyển tiền: ¶ Atomicity: trừ và cộng tiền phải cùng xong, lỗi thì hủy cả hai. ¶ Consistency: dữ liệu luôn đúng ràng buộc, ví dụ số dư không âm. ¶ Isolation: nhiều giao dịch chạy cùng lúc không làm sai nhau. ¶ Durability: đã commit thì mất điện cũng không mất dữ liệu.
* 4 isolation level và lỗi tương ứng?
! Từ lỏng tới chặt: ¶ 1. Read Uncommitted: đọc được cả dữ liệu chưa commit (dirty read). ¶ 2. Read Committed: hết lỗi trên, nhưng đọc lại cùng một dòng có thể ra giá trị khác (non-repeatable read). ¶ 3. Repeatable Read: đọc lại dòng cũ không đổi, nhưng theo chuẩn vẫn có thể xuất hiện dòng mới (phantom). ¶ 4. Serializable: chặn hết, chậm nhất. ¶ Mặc định: PostgreSQL và Oracle là Read Committed, MySQL InnoDB là Repeatable Read.
? Phân trang offset và keyset khác nhau thế nào?
! \`LIMIT 20 OFFSET 100000\`: DB vẫn phải đọc 100.000 dòng rồi bỏ đi, nên trang càng sâu càng chậm. ¶ Keyset: nhớ ID cuối của trang trước rồi lấy tiếp, \`WHERE id < :lastId ORDER BY id DESC LIMIT 20\`. Trang nào cũng nhanh, có dòng mới cũng không bị lặp. Đổi lại không nhảy thẳng tới trang 50 được. ¶ Hợp với danh sách cuộn vô tận.
? \`RANK\`, \`DENSE_RANK\`, \`ROW_NUMBER\` khác nhau thế nào?
! Với điểm 10, 10, 9: \`ROW_NUMBER\` cho 1, 2, 3; \`RANK\` cho 1, 1, 3; \`DENSE_RANK\` cho 1, 1, 2. Lấy top 3 lương mỗi phòng thì dùng \`DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)\`.
? Deadlock trong database xử lý thế nào?
! Hai transaction giữ dòng của nhau và chờ nhau mãi. Database tự phát hiện rồi hủy một bên, ứng dụng nên bắt lỗi đó và chạy lại cả transaction. ¶ Phòng tránh: luôn sửa các dòng theo cùng một thứ tự (ví dụ ID tăng dần), giữ transaction ngắn, có index để không khóa thừa dòng.
? INNER JOIN và LEFT JOIN khác nhau thế nào?
! \`INNER JOIN\`: chỉ lấy dòng khớp ở cả hai bảng. ¶ \`LEFT JOIN\`: lấy hết dòng bảng trái, bên phải không có thì để NULL. ¶ Bẫy hay gặp: với \`LEFT JOIN\`, viết \`WHERE b.status = 1\` sẽ loại luôn các dòng NULL, kết quả giống \`INNER JOIN\`. Muốn giữ thì đưa điều kiện vào \`ON\`.
? Khi nào nên phi chuẩn hóa dữ liệu?
! Phi chuẩn hóa là cố ý lưu trùng để đọc nhanh, ví dụ lưu sẵn tổng tiền trong bảng đơn hàng. ¶ Chỉ làm khi đọc rất nhiều, ghi ít, và đã thử index, cache mà vẫn chậm. Đổi lại mỗi lần sửa phải cập nhật mọi nơi. ¶ Lưu giá lúc mua không phải là lưu trùng: giá sản phẩm sau này có thể đổi, còn đơn cũ phải giữ giá cũ.
? Thay đổi schema trên production an toàn thế nào?
! Dùng Flyway hoặc Liquibase để quản lý, và chia nhỏ sao cho code cũ, code mới đều chạy được: ¶ 1. Thêm cột mới, cho phép NULL. ¶ 2. Deploy code ghi cả cột cũ và mới. ¶ 3. Cập nhật dữ liệu cũ theo từng lô. ¶ 4. Chuyển sang đọc cột mới. ¶ 5. Bản sau mới xóa cột cũ. ¶ Bảng lớn thì chú ý khóa bảng: PostgreSQL có \`CREATE INDEX CONCURRENTLY\`.
? Đọc \`EXPLAIN\` thì nhìn vào đâu?
! 1. Có quét cả bảng không: PostgreSQL ghi \`Seq Scan\`, MySQL ghi \`type = ALL\`. ¶ 2. Có dùng index không: \`Index Scan\`, hoặc cột \`key\` của MySQL. ¶ 3. Số dòng dự đoán (\`rows\`): quá lớn là đáng nghi. ¶ 4. Có sắp xếp nặng không: \`Sort\`, \`Using filesort\`. ¶ Quét cả bảng không phải lúc nào cũng xấu: bảng nhỏ thì quét hết còn nhanh hơn.
? \`DELETE\`, \`TRUNCATE\`, \`DROP\` khác nhau thế nào?
! \`DELETE\`: xóa từng dòng, có \`WHERE\`, rollback được. ¶ \`TRUNCATE\`: xóa sạch dữ liệu rất nhanh, giữ lại bảng. MySQL không rollback được, PostgreSQL thì được. ¶ \`DROP\`: xóa luôn cả bảng. ¶ Hệ thống doanh nghiệp thường không xóa thật mà đánh dấu đã xóa (soft delete) để còn tra lại.
? \`UNION\` và \`UNION ALL\` khác nhau thế nào?
! Cả hai đều ghép kết quả của hai câu query. \`UNION\` bỏ dòng trùng nên phải tốn công so sánh. \`UNION ALL\` giữ nguyên nên nhanh hơn. ¶ Biết chắc không trùng, hoặc trùng cũng không sao, thì dùng \`UNION ALL\`.
# rest
* PUT, PATCH, POST khác nhau thế nào?
! \`POST\`: tạo mới. Gọi 2 lần có thể tạo 2 bản ghi. ¶ \`PUT\`: thay toàn bộ, gửi đủ các field. Gọi nhiều lần kết quả vẫn như một lần. ¶ \`PATCH\`: chỉ sửa vài field gửi lên. Có thể lặp lại an toàn hay không là tùy cách làm. ¶ Từ chuyên môn cho "gọi nhiều lần vẫn như một lần" là idempotent.
? Idempotent là gì, làm POST thanh toán idempotent thế nào?
! Gọi nhiều lần cho cùng hiệu ứng như gọi một lần. Client gửi \`Idempotency-Key\`; server lưu key với ràng buộc unique cùng kết quả. Key đã có thì trả lại kết quả cũ, không trừ tiền lần nữa.
? 401 và 403 khác nhau thế nào?
! 401: server chưa biết bạn là ai. Thiếu token, token sai hoặc hết hạn. Cách xử lý: đăng nhập lại hoặc làm mới token. ¶ 403: server biết bạn là ai nhưng không cho làm việc đó. Đăng nhập lại cũng vô ích, phải được cấp quyền. ¶ Ví dụ: chưa đăng nhập mà gọi \`GET /api/orders\` thì 401. User thường gọi \`DELETE /api/users/7\` thì 403. ¶ Trong Spring Security: 401 do \`AuthenticationEntryPoint\` trả, 403 do \`AccessDeniedHandler\` trả. ¶ Có nơi trả 404 thay cho 403 để người lạ không biết dữ liệu đó có tồn tại.
? Khi nào trả 400, 404, 409, 422, 500?
! 400: request sai, thiếu field hoặc sai định dạng. ¶ 404: không tìm thấy. ¶ 409: đụng với trạng thái hiện tại, ví dụ email đã có, đơn đã được người khác duyệt. ¶ 422: đúng định dạng nhưng nội dung không hợp lệ. Nhiều dự án dùng 400 cho cả trường hợp này, quan trọng là thống nhất. ¶ 500: lỗi phía server.
* Luồng đăng nhập bằng JWT trong Spring Security?
! Đăng nhập: gửi tài khoản → \`AuthenticationManager\` kiểm tra → đúng thì server ký và trả JWT. ¶ Các request sau: gửi kèm \`Authorization: Bearer <token>\` → filter kiểm tra chữ ký và hạn dùng → lưu thông tin user vào \`SecurityContext\` → kiểm tra quyền → vào controller. ¶ Server không cần lưu session, nên chạy nhiều máy dễ hơn.
? JWT gồm những phần nào, có nên để dữ liệu nhạy cảm không?
! Ba phần: header (thuật toán ký), payload (thông tin như user ID, hạn dùng), signature (chữ ký). ¶ Payload chỉ được đổi sang dạng Base64URL, không hề được mã hóa bí mật, nên ai có token cũng đọc được. Chữ ký chỉ giúp phát hiện token bị sửa. ¶ Vì vậy không để mật khẩu hay dữ liệu nhạy cảm trong đó.
* User đăng xuất nhưng JWT còn hạn thì làm sao?
! JWT đã phát ra thì server không tự hủy được, nó dùng được tới khi hết hạn. ¶ Cách thường dùng: access token sống ngắn (5-15 phút), refresh token lưu ở server và xóa khi đăng xuất. ¶ Cần chặn ngay thì lưu mã token (\`jti\`) vào danh sách đen trên Redis, tự xóa khi token hết hạn. Đổi lại mỗi request phải hỏi Redis một lần.
? CORS và CSRF khác nhau thế nào?
! CORS là quy định của trình duyệt: trang web A có được đọc dữ liệu từ server B không, do server B cho phép. Nó không chặn Postman hay server khác gọi. ¶ CSRF là kiểu tấn công: user đang đăng nhập ngân hàng, bị dụ mở trang xấu, trang đó gửi lệnh và trình duyệt tự kèm cookie. ¶ Token đặt trong header \`Authorization\` thường không bị CSRF. Dùng cookie thì cần CSRF token và \`SameSite\`.
? Vì sao dùng BCrypt thay vì SHA-256 để lưu mật khẩu?
! SHA-256 chạy quá nhanh: lộ database thì kẻ xấu thử được hàng tỷ mật khẩu mỗi giây. ¶ BCrypt cố ý chạy chậm và chỉnh được độ chậm. Nó còn tự thêm chuỗi ngẫu nhiên (salt), nên hai người cùng mật khẩu vẫn ra kết quả khác nhau.
? Luồng OAuth2 authorization code hoạt động thế nào?
! Ví dụ đăng nhập bằng Google: ¶ 1. App chuyển user sang trang Google. ¶ 2. User đăng nhập và đồng ý. ¶ 3. Google trả về một mã dùng một lần. ¶ 4. Backend đem mã đó đổi lấy access token. ¶ App web chạy ở trình duyệt và app mobile bắt buộc dùng thêm PKCE để mã bị lấy trộm cũng vô dụng. Khuyến nghị hiện nay là app có backend cũng nên dùng PKCE.
? Access token và refresh token nên lưu ở đâu phía web?
! Refresh token: trong cookie \`HttpOnly\`, \`Secure\`, \`SameSite\`, JavaScript không đọc được. ¶ Access token: giữ trong biến của app, sống ngắn. ¶ Để ở \`localStorage\` thì tiện, nhưng trang bị chèn mã độc (XSS) là mất token. ¶ Dùng cookie thì phải chống CSRF. Nên đổi refresh token mới sau mỗi lần dùng.
? Thiết kế phân quyền theo role, permission, phòng ban thế nào?
! User có role (Trưởng phòng), role có nhiều permission (\`REQUEST_APPROVE\`). ¶ Code chỉ hỏi "có quyền duyệt không" bằng \`@PreAuthorize\`, không hỏi tên role. Nhờ vậy đổi role không phải sửa code. ¶ Phòng ban là quyền xem dữ liệu nào: lọc ngay trong câu query và kiểm tra lại ở service.
? Admin đổi quyền của user đang đăng nhập, làm sao có hiệu lực ngay?
! Nếu quyền nằm trong JWT thì phải đợi token hết hạn. Muốn có hiệu lực ngay: token chỉ chứa user ID, quyền đọc từ Redis và xóa cache khi admin đổi. Cách khác: lưu số phiên bản quyền trong token và so với Redis ở mỗi request. Cả hai đều tốn thêm một lần đọc Redis.
? Chống SQL Injection và IDOR thế nào?
! SQL Injection: luôn dùng tham số (\`PreparedStatement\`, \`:param\`), không nối chuỗi; tên cột sắp xếp thì đối chiếu danh sách cho phép. IDOR là đổi ID trên URL để xem dữ liệu người khác: phải kiểm tra quyền sở hữu ở server, ví dụ \`findByIdAndOwnerId\`. Dùng UUID chỉ làm khó đoán, không thay kiểm tra quyền.
* Security filter chain trong Spring Security là gì?
! Là một dãy filter mà request phải đi qua trước khi tới controller, như nhiều chốt kiểm tra. Mỗi filter lo một việc: đọc token, kiểm tra đăng nhập, kiểm tra quyền. ¶ Cấu hình bằng bean \`SecurityFilterChain\`: đường dẫn nào ai cũng vào được, đường dẫn nào cần quyền. ¶ Filter JWT tự viết thường đặt trước \`UsernamePasswordAuthenticationFilter\`. Chưa đăng nhập trả 401, thiếu quyền trả 403.
? Đổi API khi đã có client đang dùng thì làm thế nào?
! Thêm field mới vào response thường không sao. Xóa, đổi tên, đổi kiểu, hoặc bắt buộc thêm field là làm hỏng client cũ. ¶ Nếu buộc phải đổi: mở bản mới \`/v2\`, giữ \`/v1\` một thời gian, báo ngày ngừng, theo dõi còn ai gọi rồi mới tắt.
? API đăng nhập bị dò mật khẩu liên tục thì làm gì?
! 1. Giới hạn số lần thử theo tài khoản và theo IP, đếm trên Redis. ¶ 2. Sai nhiều lần thì bắt chờ lâu dần hoặc hiện CAPTCHA. Khóa hẳn tài khoản thì kẻ xấu có thể cố tình khóa người khác. ¶ 3. Báo lỗi chung chung "sai tài khoản hoặc mật khẩu". ¶ 4. Có xác thực hai lớp, ghi log và cảnh báo.
# test
* Unit test và integration test khác nhau thế nào?
! Unit test kiểm tra một class, mock dependency, chạy rất nhanh. Integration test kiểm tra nhiều phần chạy cùng nhau như DB, HTTP, cấu hình Spring; chậm hơn. Nên có nhiều unit test, vừa đủ integration test, ít test end-to-end.
? \`@Mock\` và \`@InjectMocks\` khác nhau thế nào?
! \`@Mock\` tạo object giả. \`@InjectMocks\` tạo object thật cần test và đưa các mock vào. Cần \`@ExtendWith(MockitoExtension.class)\`. \`when\` đặt kết quả trả về, \`verify\` kiểm tra method có được gọi không.
? Mock và spy khác nhau thế nào?
! Mock giả toàn bộ, method chưa khai báo trả giá trị mặc định. Spy bọc object thật, chạy code thật trừ method đã stub. Với spy nên dùng \`doReturn(x).when(spy).method()\` để không vô tình chạy method thật.
? \`@SpringBootTest\`, \`@WebMvcTest\`, \`@DataJpaTest\` khác nhau thế nào?
! \`@SpringBootTest\`: bật gần như cả ứng dụng, chậm nhất. ¶ \`@WebMvcTest\`: chỉ bật tầng controller, gọi thử bằng \`MockMvc\`. ¶ \`@DataJpaTest\`: chỉ bật phần JPA, mỗi test xong tự rollback; mặc định thay bằng DB nhúng nếu có. ¶ Chọn cái nhỏ nhất đủ dùng. Muốn thay một bean bằng đồ giả thì dùng \`@MockitoBean\`; \`@MockBean\` là bản cũ, đã bị bỏ ở Spring Boot 4.
? Test một service có gọi API bên ngoài thế nào?
! Unit test: bọc API trong một client interface rồi mock nó. Integration test: dùng WireMock giả server HTTP, thử cả thành công, lỗi 500, timeout. Không gọi API thật trong CI.
? Vì sao dùng Testcontainers thay H2?
! H2 khác database thật về cú pháp, kiểu dữ liệu, cách khóa, nên test qua mà production vẫn lỗi. Testcontainers chạy đúng PostgreSQL/MySQL trong Docker. Đổi lại chậm hơn và cần Docker trên CI.
? Image và container khác nhau thế nào?
! Image là khuôn chỉ đọc gồm nhiều layer. Container là một tiến trình chạy từ image, có thêm lớp ghi riêng. Xóa container thì dữ liệu trong lớp ghi mất, nên dữ liệu cần giữ phải đặt ở volume.
? Multi-stage build để làm gì?
! Dockerfile chia hai giai đoạn: giai đoạn đầu có JDK và Maven để build, giai đoạn sau chỉ copy file jar sang image chỉ có JRE. ¶ Image cuối nhỏ hơn và ít thứ để bị tấn công. ¶ Mẹo: copy \`pom.xml\` và tải thư viện trước, copy code sau. Lần sau chỉ sửa code thì Docker không phải tải lại thư viện.
? Merge và rebase khác nhau thế nào?
! Merge: gộp hai nhánh, giữ nguyên lịch sử, có thể thêm một commit gộp. ¶ Rebase: dời các commit của mình lên đầu nhánh kia, lịch sử thẳng và gọn hơn, nhưng commit được tạo lại. ¶ Vì vậy không rebase nhánh mà người khác đang dùng chung.
? Một pipeline CI/CD gồm những bước nào?
! Build → unit test → kiểm tra chất lượng và bảo mật → đóng image, đẩy lên registry → deploy staging → integration/smoke test → deploy production (rolling, blue-green hoặc canary) → theo dõi và rollback khi lỗi.
? Khi review code bạn chú ý điều gì?
! Theo thứ tự: đúng nghiệp vụ và case biên, bảo mật và phân quyền, transaction và đa luồng, query N+1, xử lý lỗi, test, rồi mới tới đặt tên. Format để công cụ tự kiểm tra. Góp ý kèm lý do và nói rõ cái nào bắt buộc sửa, cái nào chỉ là gợi ý.
? Docker Compose dùng để làm gì?
! Khai báo nhiều container trong một file rồi chạy hết bằng \`docker compose up\`. Ví dụ app, PostgreSQL, Redis, Kafka cho máy dev. ¶ Các container gọi nhau bằng tên service, không dùng \`localhost\`. ¶ \`depends_on\` mặc định chỉ chờ container khởi động, chưa chắc DB đã sẵn sàng; cần thêm \`healthcheck\`. ¶ Production nhiều máy thường dùng Kubernetes.
? \`git reset\` và \`git revert\` khác nhau thế nào?
! \`git revert\`: tạo commit mới để đảo ngược commit cũ, lịch sử giữ nguyên. Dùng khi đã push lên nhánh chung. ¶ \`git reset\`: lùi nhánh về commit trước, viết lại lịch sử. Chỉ dùng với commit chưa push. \`--hard\` xóa luôn cả thay đổi đang làm dở.
# mq
* Cache-aside là gì, hoạt động thế nào?
! Cache-aside là cách dùng cache mà ứng dụng tự lo việc đọc và ghi cache. Cache (như Redis) đứng bên cạnh DB, không tự nói chuyện với DB; dữ liệu nào có người cần mới được nạp vào. ¶ Đọc: tìm trong cache trước; không có thì đọc DB rồi lưu vào cache kèm thời hạn (TTL). ¶ Sửa: ghi DB xong thì xóa cache, lần đọc sau tự nạp lại. ¶ Vì sao xóa mà không ghi đè? Vì hai người sửa cùng lúc, thứ tự ghi cache có thể ngược với DB, để lại giá trị cũ. ¶ Vẫn có thể lệch trong thời gian ngắn, nên luôn đặt TTL.
? Penetration, breakdown, avalanche khác nhau thế nào?
! Ba tình huống cache không đỡ được cho DB: ¶ Penetration: hỏi mãi thứ không tồn tại. Cách chữa: lưu cả kết quả rỗng, hoặc dùng Bloom filter. ¶ Breakdown: một key rất nhiều người đọc vừa hết hạn. Cách chữa: khóa để chỉ một request nạp lại. ¶ Avalanche: rất nhiều key hết hạn cùng lúc. Cách chữa: cộng thêm số giây ngẫu nhiên vào TTL.
? Làm distributed lock bằng Redis thế nào?
! Mục đích: nhiều máy nhưng chỉ một máy được làm việc đó. ¶ Lấy khóa: \`SET key <mã ngẫu nhiên> NX PX 10000\`, nghĩa là chưa có mới đặt được, và tự hết hạn sau 10 giây phòng khi app chết. ¶ Nhả khóa: chỉ xóa nếu đúng mã của mình, làm bằng Lua script. ¶ Thực tế dùng thư viện Redisson. Khóa có thể hết hạn khi việc chưa xong, nên việc quan trọng vẫn cần ràng buộc ở DB.
? Vì sao Redis nhanh?
! Dữ liệu nằm trong RAM, cấu trúc dữ liệu tối ưu, lệnh chạy trên một luồng chính nên không tốn chi phí khóa, và dùng I/O multiplexing để phục vụ nhiều kết nối. Vì vậy tránh lệnh chạy lâu như \`KEYS *\`; dùng \`SCAN\`.
* Partition và consumer group hoạt động thế nào?
! Topic được chia thành nhiều partition, như nhiều làn đường. ¶ Trong một nhóm consumer, mỗi partition chỉ do một consumer đọc. Có 3 partition mà chạy 5 consumer thì 2 cái ngồi không. ¶ Hai nhóm khác nhau thì nhóm nào cũng nhận đủ message, ví dụ nhóm gửi email và nhóm làm báo cáo. ¶ Offset là vị trí đã đọc tới đâu của mỗi nhóm.
? Kafka đảm bảo thứ tự message thế nào?
! Chỉ trong cùng một partition. Gửi cùng key (ví dụ \`orderId\`) thì message của đơn đó vào cùng partition và giữ thứ tự. Tăng số partition sẽ làm đổi cách phân key.
* Consumer nhận một message hai lần thì sao?
! Chuyện bình thường với Kafka: xử lý xong nhưng app chết trước khi báo "đã đọc" thì message được gửi lại. ¶ Cách chữa: lưu ID của message vào bảng có unique, trong cùng transaction với nghiệp vụ. ID đã có thì bỏ qua. ¶ Mục tiêu là xử lý lại vẫn không gây hại (idempotent).
? Làm sao để không mất message Kafka?
! Bên gửi: \`acks=all\` (chờ các bản sao nhận đủ), có retry. ¶ Phía Kafka: 3 bản sao (\`replication.factor=3\`) và \`min.insync.replicas=2\`. ¶ Bên nhận: xử lý xong rồi mới commit offset. Commit trước mà app chết giữa chừng là mất. ¶ Nếu phải ghi DB rồi gửi Kafka thì thêm Outbox.
? Message xử lý lỗi mãi thì làm gì?
! Retry vài lần với thời gian chờ tăng dần; vẫn lỗi thì chuyển sang dead letter topic để không chặn partition, kèm cảnh báo và cách chạy lại. Lỗi dữ liệu sai thì chuyển thẳng, không cần retry.
? Khi nào dùng Kafka, khi nào dùng RabbitMQ?
! Kafka: luồng sự kiện lớn, cần lưu và đọc lại, nhiều nhóm cùng đọc. RabbitMQ: hàng đợi công việc, định tuyến linh hoạt, xác nhận từng message, lưu lượng vừa phải.
? Các kiểu dữ liệu Redis và khi nào dùng?
! String: cache JSON, bộ đếm \`INCR\`. Hash: object cần sửa từng field. List: hàng đợi đơn giản. Set: tập không trùng. Sorted Set: bảng xếp hạng, rate limit sliding window. Stream: message có consumer group. Nên đặt TTL cho dữ liệu cache.
? Redis chết thì hệ thống của bạn ra sao?
! Nếu chỉ là cache: bắt lỗi, đọc thẳng DB, đặt timeout ngắn và circuit breaker; cần bảo vệ DB vì tải sẽ dồn về. Nếu giữ session hoặc blacklist token thì ảnh hưởng nặng hơn, phải quyết định trước là chặn hay cho qua. Giảm rủi ro bằng Sentinel hoặc Cluster.
? Consumer lag tăng cao thì xử lý thế nào?
! Lag là số message chưa xử lý. Xem consumer có lỗi hoặc rebalance liên tục không, rồi xem bước nào chậm: DB hay API ngoài. Tối ưu xử lý, ghi theo lô, tăng consumer; số consumer hữu ích tối đa bằng số partition. Tăng partition làm đổi vị trí của key nên cần cẩn thận nếu phụ thuộc thứ tự.
? Redis đầy bộ nhớ thì chuyện gì xảy ra?
! Tùy cấu hình \`maxmemory-policy\`. Để \`noeviction\` (mặc định) thì lệnh ghi báo lỗi, đọc vẫn được. Để \`allkeys-lru\` thì nó tự xóa key lâu không dùng, hợp với cache. ¶ Cần kiểm tra: key có quên đặt TTL không, có key nào quá lớn không (\`redis-cli --bigkeys\`). ¶ Đừng để cache chung chỗ với dữ liệu không được mất.
? Rebalance trong Kafka là gì?
! Là lúc Kafka chia lại partition cho các consumer, xảy ra khi có consumer vào, ra, hoặc bị coi là đã chết. Trong lúc đó việc đọc có thể bị ngắt quãng. ¶ Lỗi hay gặp: xử lý một lô quá lâu, vượt \`max.poll.interval.ms\`, nên bị đá ra rồi message chạy lại từ đầu. ¶ Cách chữa: giảm \`max.poll.records\`, xử lý nhanh hơn, hoặc tăng thời hạn.
# micro
? Microservices hơn và kém monolith ở đâu?
! Hơn: deploy và scale riêng từng phần, team độc lập, lỗi được khoanh vùng. Kém: phức tạp vận hành, gọi qua mạng chậm và dễ lỗi, dữ liệu phân tán, khó debug. Team nhỏ, sản phẩm mới thường nên bắt đầu bằng monolith chia module rõ.
? API Gateway làm gì?
! Là cửa vào duy nhất: định tuyến, xác thực, rate limit, TLS, log. Không nên đặt logic nghiệp vụ ở đây. Nó cần chạy nhiều bản để không thành điểm chết duy nhất.
? Gọi đồng bộ hay bất đồng bộ?
! Đồng bộ (REST, gRPC) khi cần kết quả ngay, nhưng service bị gọi chết thì mình bị ảnh hưởng. Bất đồng bộ (Kafka) khi có thể xử lý sau như gửi email, cập nhật báo cáo; bền hơn nhưng dữ liệu nhất quán trễ.
? Circuit breaker hoạt động thế nào?
! Giống cầu dao điện, có 3 trạng thái: ¶ Đóng (Closed): gọi bình thường và đếm lỗi. ¶ Mở (Open): lỗi quá nhiều thì ngắt, báo lỗi ngay hoặc trả kết quả dự phòng, không gọi nữa. ¶ Nửa mở (Half-open): sau một lúc cho vài request đi thử, ổn thì đóng lại, lỗi thì mở tiếp. ¶ Mục đích: không chờ vô ích và cho bên kia thời gian hồi phục.
? Retry sai cách gây hại gì?
! Mọi client cùng retry làm service đang yếu chết hẳn, và thao tác không idempotent bị lặp. Nên luôn có timeout, giới hạn số lần, chờ tăng dần kèm ngẫu nhiên, chỉ retry lỗi tạm thời, kết hợp circuit breaker.
? Đã tạo đơn nhưng thanh toán lỗi thì xử lý dữ liệu thế nào?
! Dùng Saga: đơn ở trạng thái \`PENDING\`; thanh toán thành công thì chuyển \`CONFIRMED\`, thất bại thì chạy bước bù là hủy đơn và trả lại tồn kho. Mỗi bước phải idempotent. Trường hợp timeout không rõ kết quả thì đối soát với cổng thanh toán.
? Saga choreography và orchestration khác nhau thế nào?
! Choreography: không ai chỉ huy, service này xong thì phát sự kiện, service kia nghe và làm tiếp. Đơn giản, nhưng nhiều bước thì khó biết đang ở đâu. ¶ Orchestration: có một bộ điều phối ra lệnh từng bước. Dễ theo dõi hơn nhưng thêm một phần phải viết và vận hành. ¶ Ít bước chọn cách đầu, nhiều bước chọn cách sau.
? Outbox pattern giải quyết vấn đề gì?
! Vấn đề: lưu DB xong, chưa kịp gửi Kafka thì app chết. Đơn đã có nhưng service khác không biết. ¶ Cách làm: trong cùng transaction, lưu đơn và lưu luôn "message cần gửi" vào bảng \`outbox\`. Một tiến trình riêng đọc bảng này và gửi đi. ¶ Có thể gửi trùng, nên bên nhận phải bỏ qua được message trùng.
? Debug một request đi qua 5 service thế nào?
! Mỗi request có một trace ID, tạo ở gateway và truyền qua mọi service, có trong từng dòng log. ¶ Lấy trace ID → mở trace trên Tempo hoặc Jaeger để xem chặng nào chậm hay lỗi → tìm log theo trace ID trên Loki hoặc ELK để biết vì sao. ¶ OpenTelemetry lo việc tạo và truyền trace ID.
? Vì sao mỗi service nên có database riêng?
! Để service này đổi bảng không làm hỏng service khác, và mỗi service tự mở rộng được. ¶ Đổi lại không JOIN chéo được. Cần dữ liệu của bên khác thì gọi API, hoặc nghe sự kiện và giữ một bản sao các field hay dùng. Bản sao có thể trễ một chút.
* API bên thứ ba bị timeout thì xử lý thế nào?
! Luôn đặt connect timeout và read timeout, không gọi trong transaction DB. Timeout không có nghĩa là thất bại: bên kia có thể đã xử lý, nên chỉ retry khi idempotent, có giãn cách và giới hạn số lần. Lỗi kéo dài thì dùng circuit breaker. Với thanh toán: để trạng thái chờ rồi tra cứu lại kết quả.
? Trace ID truyền qua các service và Kafka bằng cách nào?
! Theo chuẩn W3C, HTTP truyền qua header \`traceparent\`, Kafka truyền qua header của message. OpenTelemetry tự gắn và đọc các header này. Trace ID được đưa vào MDC để in ra log, nhờ đó từ log trên Loki mở được trace trên Tempo. Chạy sang thread khác thì phải truyền context theo.
? Service discovery là gì?
! Các service chạy nhiều bản, địa chỉ IP thay đổi liên tục. Service discovery là "danh bạ" để tìm nhau bằng tên. ¶ Eureka hoặc Consul: service tự đăng ký khi bật. ¶ Kubernetes có sẵn: gọi thẳng \`http://order-service\`, không cần Eureka.
? Eventual consistency là gì?
! Nghĩa là dữ liệu giữa các service có thể lệch một lúc, nhưng cuối cùng sẽ khớp. ¶ Ví dụ: đặt hàng xong, vài giây sau trang báo cáo mới cập nhật. ¶ Chấp nhận được với báo cáo, thông báo, tìm kiếm. Không dùng cho việc kiểm tra số dư hay tồn kho lúc trừ: chỗ đó phải đọc ở nơi giữ dữ liệu gốc. ¶ Giao diện nên báo "đang xử lý" để người dùng không tưởng là lỗi.
# solid
* SOLID gồm những gì?
! S: mỗi class lo một việc. ¶ O: thêm tính năng bằng cách thêm class mới, hạn chế sửa code cũ. ¶ L: dùng lớp con thay lớp cha thì chương trình vẫn đúng. ¶ I: interface nhỏ, không bắt class viết method nó không dùng. ¶ D: phụ thuộc vào interface, không phụ thuộc class cụ thể. ¶ Nên kèm một ví dụ thật, dễ nhất là thêm loại đơn mới chỉ bằng một class mới (chữ O).
? Thay một chuỗi \`if-else\` dài bằng pattern nào?
! Strategy: mỗi nhánh thành một class, cùng một interface, ví dụ \`PaymentStrategy\`. ¶ Trong Spring, inject \`Map<String, PaymentStrategy>\` thì key chính là tên bean, lấy ra theo loại là xong. ¶ Chỉ 2-3 nhánh và ít đổi thì cứ để \`if\` hoặc \`switch\` cho đơn giản.
? Viết Singleton thread-safe thế nào?
! Singleton là class chỉ có một object. Cách gọn nhất: \`enum\` có một phần tử. ¶ Muốn dùng tới mới tạo: đặt object trong một class \`static\` lồng bên trong (holder). ¶ Cách kiểm tra hai lần rồi khóa cũng được, nhưng field phải là \`volatile\`. ¶ Trong Spring thì không cần tự viết, bean mặc định đã là singleton.
? Ví dụ vi phạm nguyên tắc Liskov?
! \`Square\` kế thừa \`Rectangle\`: đặt chiều rộng làm đổi luôn chiều cao, code dùng \`Rectangle\` bị sai. Ví dụ khác: lớp con ném \`UnsupportedOperationException\` cho method của lớp cha. Nên tách interface hoặc dùng composition.
? Factory và Builder khác nhau thế nào?
! Factory trả lời câu "tạo loại nào": đưa vào \`"MOMO"\` thì nhận về \`MomoPayment\`, nơi gọi chỉ biết interface \`Payment\`. ¶ Builder trả lời câu "tạo thế nào": một object nhiều tham số, đặt từng cái rồi \`build()\`, ví dụ \`User.builder().name("An").age(25).build()\`. Dễ đọc hơn constructor 8 tham số và kiểm tra được trước khi tạo. ¶ Gặp hằng ngày: \`BeanFactory\` của Spring, \`@Builder\` của Lombok, \`HttpRequest.newBuilder()\`. ¶ Hai cái dùng chung được: factory chọn loại, bên trong dùng builder để ráp.
? Proxy và Decorator khác nhau thế nào?
! Cấu trúc giống nhau, đều bọc object cùng interface. Proxy kiểm soát việc truy cập: transaction, phân quyền, lazy load. Decorator thêm tính năng và xếp chồng được, ví dụ \`BufferedInputStream\` bọc \`FileInputStream\`.
? Spring đang dùng những pattern nào?
! Singleton (bean mặc định), Factory (\`BeanFactory\`), Proxy (AOP, \`@Transactional\`), Template Method (\`JdbcTemplate\`), Observer (\`ApplicationEvent\`), Strategy (\`PasswordEncoder\`), Front Controller (\`DispatcherServlet\`).
? Vì sao nên ưu tiên composition hơn kế thừa?
! Kế thừa buộc chặt lớp con với chi tiết của lớp cha, sửa cha dễ hỏng con. Composition ghép các object qua interface, thay đổi được lúc chạy và dễ test. Chỉ kế thừa khi quan hệ thật sự là "là một".
? Bạn nhận ra code cần refactor bằng dấu hiệu nào?
! Method quá dài, class làm nhiều việc, code lặp, quá nhiều tham số, số và chuỗi "ma thuật", một thay đổi nhỏ phải sửa nhiều file. Viết test trước, sửa từng bước nhỏ, không trộn refactor với thêm tính năng.
* Bạn đã dùng design pattern nào trong dự án? Vì sao?
! Chọn 1-2 pattern đã dùng thật và kể theo: vấn đề → pattern → kết quả. Ví dụ Strategy cho các loại đơn phê duyệt: mỗi loại một class, Spring inject thành \`Map\`, thêm loại mới không sửa code cũ. Nên nói cả lúc không cần dùng pattern, tránh liệt kê tên.
? Observer và Template Method là gì?
! Observer: một nơi phát tin, nhiều nơi đăng ký nghe. Ví dụ đơn được duyệt thì phát một sự kiện, phần gửi email và phần ghi lịch sử tự nghe và xử lý. Trong Spring là \`ApplicationEvent\` và \`@EventListener\`. ¶ Template Method: lớp cha viết sẵn khung các bước, lớp con chỉ viết bước khác nhau. Ví dụ xuất báo cáo: đọc dữ liệu, định dạng, ghi file; chỉ bước định dạng là khác giữa Excel và PDF.
# design
? Trình bày một bài system design theo thứ tự nào?
! Hỏi rõ yêu cầu chức năng và quy mô → ước lượng lưu lượng, dung lượng → API chính → mô hình dữ liệu → sơ đồ tổng thể → đi sâu một hai điểm nghẽn → nói về lỗi, giám sát và đánh đổi. Luôn nói lý do của lựa chọn.
? Chống bán trùng một ghế khi nhiều người đặt cùng lúc?
! Chốt chặn cuối phải ở DB: unique \`(chuyến, ghế)\` hoặc \`UPDATE ... WHERE status='FREE'\` rồi kiểm tra số dòng bị sửa. Giữ ghế tạm 5-10 phút kèm thời hạn; hết hạn thì nhả. Redis lock chỉ giảm tải, không thay ràng buộc DB.
? Thiết kế dịch vụ rút gọn link?
! \`POST /links\` tạo mã, \`GET /{code}\` chuyển hướng. Mã là ID tăng dần đổi sang Base62, hoặc chuỗi ngẫu nhiên có unique. Đọc nhiều hơn ghi nên cache mã nóng trên Redis. 302 nếu cần đếm click, 301 trình duyệt có thể cache. Ghi lượt click bất đồng bộ qua queue.
? Scale ngang và scale dọc khác nhau thế nào?
! Dọc: tăng CPU/RAM một máy, đơn giản nhưng có trần. Ngang: thêm máy sau load balancer, bền hơn nhưng app phải stateless: session để ở Redis hoặc dùng token, file để ở object storage.
? Dùng read replica cần lưu ý gì?
! Giảm tải đọc nhưng có độ trễ đồng bộ: vừa ghi xong đọc ở replica có thể chưa thấy. Dữ liệu cần mới ngay thì đọc từ primary. Replica không giúp khi nghẽn ở ghi.
? Sharding là gì, chọn shard key thế nào?
! Chia dữ liệu ra nhiều database theo khóa. Khóa tốt thì phân bố đều và đa số query chỉ vào một shard, ví dụ \`userId\`. Nhược điểm: JOIN, transaction và chia lại dữ liệu đều khó. Nên thử index, cache, replica trước.
? Làm rate limit thế nào?
! Đếm theo user hoặc IP trên Redis để mọi instance dùng chung. Thuật toán hay dùng: token bucket (cho phép dồn ngắn) hoặc sliding window. Vượt ngưỡng trả 429 kèm \`Retry-After\`. Thường đặt ở gateway.
? Định lý CAP nói gì?
! Khi mạng giữa các máy bị đứt, hệ thống phải chọn một: ¶ Đúng (Consistency): từ chối trả lời còn hơn trả dữ liệu cũ. ¶ Sẵn sàng (Availability): vẫn trả lời, chấp nhận dữ liệu có thể cũ. ¶ Chuyển tiền thì chọn đúng; lượt thích, bảng tin thì chọn sẵn sàng.
? Load balancer làm gì?
! Đứng trước nhiều máy và chia request cho từng máy. Nó thường xuyên kiểm tra máy nào còn sống (health check), máy hỏng thì ngừng gửi tới. ¶ Cách chia hay gặp: lần lượt từng máy, hoặc chọn máy đang ít kết nối nhất. ¶ Để chia thoải mái thì app không nên giữ session trong máy, hãy để ở Redis hoặc dùng token. ¶ Bản thân load balancer cũng cần chạy ít nhất hai bản.
# prod
* API đột nhiên chậm, bạn làm gì?
! Xác định phạm vi: một hay mọi API, từ lúc nào, có deploy gì không. Xem metric và trace để biết chậm ở app, DB hay API ngoài. Kiểm tra slow query, connection pool, GC, cache. Giảm ảnh hưởng trước (rollback, tăng instance), sửa gốc sau.
? CPU server lên 100%, tìm nguyên nhân thế nào?
! 1. \`top -H -p <pid>\` để tìm thread đang ăn CPU. ¶ 2. Chạy \`jstack <pid>\` để xem các thread đang làm gì, tìm thread có \`nid\` trùng ID ở bước 1. JDK cũ in \`nid\` ở hệ 16 nên phải đổi số; JDK mới in thẳng hệ 10. ¶ 3. Lấy vài lần cách nhau vài giây để so. ¶ Nếu là thread dọn rác (GC) thì nghi thiếu bộ nhớ. Nếu là thread nghiệp vụ thì nghi vòng lặp vô hạn, regex nặng.
? Hết connection pool thì kiểm tra gì?
! Xem số connection đang dùng, đang rảnh, đang chờ (metric của HikariCP). ¶ Nguyên nhân hay gặp: query chậm; gọi API ngoài trong transaction; quên trả connection; \`REQUIRES_NEW\` lồng nhau. ¶ Bật \`leakDetectionThreshold\` để tìm chỗ giữ quá lâu. ¶ Đừng tăng pool ngay: DB có thể càng quá tải.
? Vừa deploy xong thì lỗi tăng vọt, làm gì trước?
! Rollback hoặc tắt feature flag trước, tìm nguyên nhân sau. Thông báo cho team, giữ log và metric. Lưu ý thay đổi DB phải tương thích ngược thì mới rollback được. Sau đó viết lại nguyên nhân và cách phòng ngừa.
? Nên log những gì và không log gì?
! Log trace ID, mã nghiệp vụ, kết quả và thời gian gọi ngoài, exception đầy đủ ở một nơi. Không log mật khẩu, token, số thẻ, dữ liệu cá nhân. Dùng đúng mức: ERROR cần người xử lý, WARN bất thường, INFO mốc nghiệp vụ.
? Log, metric và trace khác nhau thế nào?
! Metric là con số theo thời gian, cho biết có vấn đề. Trace là đường đi của một request, cho biết chậm ở đâu. Log là chi tiết sự kiện, cho biết vì sao. Quy trình: cảnh báo từ metric → mở trace → đọc log theo trace ID. Ví dụ bộ công cụ: Prometheus, Tempo, Loki, xem trên Grafana.
? Bạn đặt cảnh báo cho những chỉ số nào?
! Ưu tiên thứ người dùng cảm nhận: tỉ lệ lỗi 5xx, độ trễ p95/p99, lượng request bất thường. Sau đó là tài nguyên: connection pool, heap và GC, CPU, đĩa, Kafka lag. Cảnh báo phải kéo dài vài phút mới bắn và phải có việc để làm, nếu không cả team sẽ quen bỏ qua.
? Ứng dụng treo nhưng CPU thấp thì tìm nguyên nhân thế nào?
! CPU thấp nghĩa là các thread đang chờ, không phải đang chạy. ¶ Chạy \`jstack\` vài lần để xem chúng chờ gì: chờ khóa của nhau (deadlock), chờ connection DB, hay chờ API ngoài. ¶ Thường gặp nhất là gọi API không đặt timeout. ¶ Xử lý tạm: khởi động lại từng máy, nhưng nhớ lấy thread dump trước, nếu không sẽ mất dấu vết.
? Lỗi chỉ xảy ra trên production, máy mình không bị thì làm sao?
! 1. Lấy đủ thông tin: log, trace ID, giờ xảy ra, user nào. ¶ 2. So sự khác nhau: phiên bản, cấu hình, lượng dữ liệu, múi giờ, số máy chạy cùng lúc. ¶ 3. Thử tái hiện ở staging với dữ liệu đã che thông tin cá nhân. ¶ 4. Chưa ra thì thêm log đúng chỗ nghi ngờ rồi chờ lần sau. ¶ Không debug trực tiếp trên production.
? Lỡ chạy \`UPDATE\` sai trên production thì làm gì?
! 1. Chưa commit thì rollback ngay. ¶ 2. Đã commit thì báo leader liền, đừng tự sửa trong im lặng. ¶ 3. Xem ảnh hưởng những dòng nào, cần thì tạm dừng chức năng liên quan. ¶ 4. Lấy dữ liệu đúng từ backup hoặc bảng lịch sử, thử trên bản copy trước. ¶ Phòng ngừa: chạy \`SELECT\` với cùng điều kiện trước, đặt trong transaction, có người xem lại script, hạn chế quyền ghi.
? Cho user import file Excel 100.000 dòng thì làm thế nào?
! 1. Nhận file, lưu lại, trả về mã công việc ngay, không bắt user chờ. ¶ 2. Chạy nền, đọc từng phần chứ không nạp cả file vào RAM (kiểu streaming). ¶ 3. Kiểm tra từng dòng, ghi DB theo lô 500-1.000. ¶ 4. Dòng lỗi thì gom vào file kết quả cho user tải về. ¶ 5. Hiện tiến độ, và chạy lại không bị trùng. ¶ Hỏi trước nghiệp vụ: một dòng sai thì bỏ dòng đó hay hủy cả file?
# work
* Giới thiệu dự án gần nhất và phần bạn trực tiếp làm?
! Nói trong 2 phút: dự án giải quyết việc gì, cho ai, bao nhiêu user → kiến trúc và công nghệ → phần mình làm → một kết quả đo được. Dùng "em làm" cho việc của mình, "team làm" cho việc chung. Không nhận phần mình không làm, vì sẽ bị hỏi sâu. Viết sẵn ở mục Kể dự án.
* Bug khó nhất bạn từng xử lý?
! Kể theo thứ tự: triệu chứng và ảnh hưởng → các giả thuyết đã thử → bằng chứng tìm ra nguyên nhân (log, trace, tái hiện) → cách sửa → cách phòng ngừa. Người phỏng vấn chú ý cách bạn tìm hơn là độ khó của bug. Chọn chuyện thật để trả lời được câu hỏi tiếp.
* Thiết kế workflow phê duyệt nhiều cấp thế nào?
! Tách cấu hình và dữ liệu chạy: bảng quy trình và các bước (ai duyệt, điều kiện), bảng đơn (trạng thái, bước hiện tại), bảng lịch sử chỉ thêm không sửa. Đơn đang chạy giữ phiên bản quy trình lúc tạo. Chuyển trạng thái qua một chỗ duy nhất để kiểm tra hợp lệ. Tính cả từ chối, trả lại, ủy quyền, quá hạn.
? Hai người cùng duyệt một đơn một lúc thì sao?
! Dùng optimistic lock với \`@Version\`: người sau bị lỗi, trả 409 và báo đơn đã được xử lý. Hoặc update có điều kiện: \`UPDATE ... SET status='APPROVED' WHERE id=? AND status='PENDING'\`, số dòng bằng 0 nghĩa là người khác đã duyệt. Không chỉ dựa vào việc ẩn nút trên giao diện.
? Đơn đã duyệt nhưng gửi thông báo thất bại thì xử lý ra sao?
! Không rollback việc duyệt vì thông báo là việc phụ. Tách ra: gửi sau khi commit bằng \`@TransactionalEventListener(phase = AFTER_COMMIT)\`. Cần chắc chắn không mất thì ghi outbox cùng transaction, worker gửi và retry, quá số lần thì đưa vào danh sách lỗi để gửi lại.
? User bấm gửi đơn hai lần, làm sao tránh tạo trùng?
! Giao diện khóa nút sau khi bấm, nhưng chốt chặn phải ở server. Client gửi kèm \`Idempotency-Key\`, server lưu key với unique constraint; request sau trùng key thì trả lại kết quả cũ. Nếu nghiệp vụ có khóa tự nhiên, ví dụ một người chỉ một đơn nghỉ mỗi ngày, thì đặt unique constraint luôn.
? Bạn bất đồng giải pháp với leader thì làm gì?
! Hỏi để hiểu lý do trước, vì leader có thể biết ràng buộc mình chưa biết. Nêu ý kiến bằng dữ liệu: rủi ro, chi phí, số đo hoặc bản thử nhỏ. Leader quyết thì làm theo và ghi lại rủi ro. Kèm một ví dụ thật; tránh kể theo hướng mình đúng còn leader sai.
* Có nguy cơ trễ deadline thì bạn làm gì?
! Báo sớm, ngay khi thấy nguy cơ, không đợi tới ngày cuối. ¶ Nói rõ: còn việc gì, vướng ở đâu, cần thêm bao lâu. ¶ Đưa lựa chọn cho leader: cắt bớt phần chưa cần, thêm người, hoặc lùi ngày. ¶ Không âm thầm bỏ test để kịp. Kèm một ví dụ thật và điều bạn rút ra.
? Yêu cầu mơ hồ hoặc đổi giữa chừng thì xử lý thế nào?
! Mơ hồ: hỏi lại bằng ví dụ cụ thể ("trường hợp A thì kết quả là gì?"), gửi hình phác thảo, rồi ghi lại điều đã chốt. ¶ Đổi giữa chừng: xem ảnh hưởng tới phần nào và mất thêm bao lâu, báo lại để người quyết định chọn, rồi mới làm. ¶ Phần hay thay đổi thì tách riêng để lần sau dễ sửa.
? Người duyệt nghỉ phép thì đơn bị kẹt, thiết kế thế nào?
! Cho ủy quyền có thời hạn: từ ngày nào tới ngày nào, ai duyệt thay. Lịch sử phải ghi cả hai người: ai bấm và thay cho ai. ¶ Đơn để quá lâu thì tự nhắc, quá hạn nữa thì chuyển lên cấp trên. ¶ Chú ý: không cho tự duyệt đơn của chính mình qua ủy quyền.
# ext
* Gọi API thanh toán bị timeout, không biết tiền đã trừ chưa thì làm gì?
! Không coi là thất bại và không tạo giao dịch mới. Để giao dịch ở trạng thái chờ, gọi API tra cứu bằng mã giao dịch của mình; tra chưa ra thì thử lại sau, kết hợp webhook. Mã giao dịch phải tạo và lưu DB trước khi gọi. Cuối ngày đối soát với file của đối tác.
* Đặt connect timeout và read timeout bao nhiêu là hợp lý?
! Connect timeout ngắn, khoảng 1-3 giây. Read timeout dựa vào p99 thực tế của đối tác cộng thêm một khoảng, và phải nhỏ hơn thời gian chờ của phía gọi mình. Đặt cả timeout khi chờ lấy connection từ pool. Không dùng mặc định, vì nhiều HTTP client mặc định chờ vô hạn.
* Lỗi nào nên retry, lỗi nào không?
! Nên retry: lỗi mạng, 429, 502, 503, 504. Không retry: 400, 401, 403, 404, 422, vì gửi lại vẫn lỗi; riêng 401 có thể lấy token mới rồi thử đúng một lần. Request POST chỉ retry khi có idempotency key. Dùng exponential backoff kèm jitter, giới hạn 2-3 lần.
* API đối tác chậm làm cả hệ thống của bạn chậm theo, xử lý thế nào?
! Vì sao bị: các thread đều đứng chờ đối tác, không còn thread phục vụ API khác. ¶ Cách chữa: ¶ 1. Đặt timeout ngắn. ¶ 2. Giới hạn số request cùng lúc tới từng đối tác (bulkhead), để đối tác này chậm không ảnh hưởng phần khác. ¶ 3. Lỗi nhiều thì ngắt tạm bằng circuit breaker. ¶ 4. Việc không cần kết quả ngay thì đưa vào hàng đợi, trả 202 rồi báo sau.
* Vì sao không nên gọi API ngoài trong \`@Transactional\`?
! 1. Transaction giữ connection DB suốt lúc chờ. Đối tác chậm là hết connection. ¶ 2. DB rollback được, nhưng lời gọi ra ngoài thì không rút lại được. ¶ Cách làm: lưu trạng thái chờ và commit → gọi API → mở transaction mới để cập nhật kết quả. Hoặc ghi outbox rồi để tiến trình khác gọi.
* Đối tác trả 429 vì gọi quá nhiều thì làm gì?
! Đọc \`Retry-After\` rồi mới gọi lại, không retry ngay. Chủ động giới hạn tốc độ phía mình; nhiều instance thì đếm chung trên Redis. Đưa request vào queue để rải đều, cache dữ liệu ít đổi, dùng API gọi theo lô nếu có. Vẫn thiếu thì xin tăng hạn mức.
? Đối tác sập nhiều giờ thì hệ thống của bạn chạy thế nào?
! Circuit breaker mở để lỗi nhanh. Dữ liệu tham khảo thì trả bản cache và ghi rõ thời điểm cập nhật. Thao tác ghi thì lưu lại ở trạng thái chờ, gửi bù khi đối tác hoạt động lại, có giới hạn tốc độ để không làm họ sập tiếp. Báo người dùng rõ ràng và gửi cảnh báo cho team.
? Token của đối tác hết hạn đúng lúc nhiều request cùng gọi thì sao?
! Nếu mỗi request tự xin token mới thì gọi trùng, có đối tác còn hủy token cũ. Lưu token chung trên Redis, làm mới trước khi hết hạn khoảng 1 phút, và dùng lock để chỉ một request đi xin. Nhận 401 thì lấy token mới và thử lại đúng một lần.
* Đối tác gọi webhook nhiều lần hoặc sai thứ tự thì xử lý thế nào?
! Lưu event ID với unique constraint, trùng thì trả 200 và bỏ qua. Sai thứ tự thì kiểm tra chuyển trạng thái có hợp lệ không, ví dụ đã \`SUCCESS\` thì không về \`PENDING\`, hoặc gọi API lấy trạng thái mới nhất. Nhận xong lưu lại và trả 2xx nhanh, xử lý nặng chạy nền.
? Làm sao biết webhook đúng là do đối tác gửi?
! Kiểm tra chữ ký HMAC tính trên body gốc, trước khi parse JSON, và so sánh bằng \`MessageDigest.isEqual\`. Kiểm tra timestamp để chống gửi lại request cũ. Có thể thêm danh sách IP cho phép hoặc mTLS. Không tin số tiền trong body ngay, cần đối chiếu với đơn trong DB.
? Webhook của đối tác không tới thì sao?
! Không dựa hoàn toàn vào webhook. Chạy job định kỳ tìm giao dịch chờ quá lâu, ví dụ 10 phút, rồi gọi API tra cứu. Webhook và job có thể cùng cập nhật nên phải dùng chung một hàm idempotent. Đặt cảnh báo khi số giao dịch chờ tăng bất thường.
? Đối tác tự ý đổi response làm hệ thống lỗi, phòng tránh thế nào?
! Đặt một lớp adapter: DTO của đối tác chỉ nằm ở đó, nghiệp vụ dùng model của mình. Bỏ qua field lạ, kiểm tra field bắt buộc, enum lạ thì đưa về \`UNKNOWN\`. Có contract test chạy định kỳ với sandbox và cảnh báo khi lỗi parse tăng. Thống nhất với đối tác về version và thời gian báo trước.
? Đối tác trả HTTP 200 nhưng trong body báo lỗi thì xử lý thế nào?
! Kiểm tra cả HTTP status và mã lỗi trong body ở lớp adapter, rồi đổi thành exception của mình: lỗi nghiệp vụ, lỗi tạm thời được retry, lỗi cấu hình. Retry và circuit breaker phải dựa vào exception này, nếu chỉ nhìn HTTP status thì chúng sẽ coi là thành công.
? Đồng bộ 100.000 bản ghi từ hệ thống ngoài thế nào?
! Lần đầu lấy hết theo trang, sau đó chỉ lấy phần thay đổi theo \`updatedAt\` hoặc cursor. Lưu vị trí sau mỗi trang để lỗi thì chạy tiếp. Ghi theo lô bằng upsert với mã của đối tác làm khóa unique nên chạy lại không trùng. Lấy lùi vài phút để không sót. Bản ghi bị xóa cần cách phát hiện riêng.
? Dữ liệu hai hệ thống bị lệch nhau thì làm gì?
! Thống nhất trước bên nào là nguồn đúng cho từng loại dữ liệu. Chạy job đối soát so theo mã giao dịch, số tiền, trạng thái, rồi chia nhóm: bên mình thiếu, bên họ thiếu, khác giá trị. Loại rõ ràng thì tự sửa, liên quan tới tiền thì đưa người duyệt. Ghi lại lịch sử sửa và tìm nguyên nhân gốc.
? Một màn hình cần dữ liệu từ 5 API ngoài, làm sao cho nhanh?
! Gọi song song bằng \`CompletableFuture\` với thread pool riêng, mỗi lời gọi có timeout; tổng thời gian gần bằng API chậm nhất. API phụ lỗi thì vẫn trả phần còn lại và đánh dấu phần thiếu. Dữ liệu ít đổi thì cache. Nếu các API phụ thuộc nhau thì chỉ song song được một phần.
? Chọn \`RestTemplate\`, \`RestClient\`, \`WebClient\` hay OpenFeign?
! \`RestTemplate\`: gặp nhiều ở dự án cũ, đã bị đánh dấu ngừng dùng ở Spring 7. ¶ \`RestClient\` (từ Spring 6.1): lựa chọn cho code mới, gọi xong chờ kết quả như bình thường. ¶ \`WebClient\`: khi dự án viết kiểu reactive hoặc nhận dữ liệu dạng luồng. ¶ OpenFeign: chỉ cần khai báo interface, gọn khi gọi nhiều service. ¶ Dùng cái nào cũng phải đặt timeout.
? Đối tác nói lỗi do phía bạn, làm sao chứng minh?
! Mỗi lần gọi ghi lại: thời gian, endpoint, mã giao dịch, request ID của đối tác, HTTP status, thời gian phản hồi, body đã che token và dữ liệu cá nhân. Gửi họ request ID và thời điểm kèm múi giờ, cùng lệnh \`curl\` tái hiện trên sandbox. Trao đổi bằng dữ liệu, không đổ lỗi.
? Quản lý và đổi API key của đối tác thế nào?
! Lưu trong Vault hoặc Secret, mỗi môi trường một key, không ghi vào Git hay log. Đổi key không gián đoạn: tạo key mới khi key cũ còn hiệu lực → cập nhật ứng dụng → xác nhận đã chạy bằng key mới → thu hồi key cũ. Theo dõi ngày hết hạn của key và chứng chỉ để đổi trước.
? Đối tác chưa có sandbox nhưng bạn phải làm trước thì sao?
! Thống nhất contract trước, tốt nhất là file OpenAPI có cả mã lỗi. Viết interface phía mình và giả lập bằng WireMock, gồm cả timeout, 500, 429 và response thiếu field. Khi có API thật chỉ cần thay cấu hình và sửa adapter. Báo sớm với PM rằng cần thời gian tích hợp thật.
? Có hai nhà cung cấp cùng chức năng, thiết kế thế nào để chuyển đổi?
! Một interface chung, mỗi nhà cung cấp một adapter, chọn bằng cấu hình (Strategy). Với SMS hoặc email, lỗi thì chuyển sang bên kia được, chấp nhận có thể gửi trùng. Với thanh toán, timeout thì không tự chuyển vì có thể trừ tiền hai lần; phải tra cứu kết quả bên đầu trước.
? User nhập URL để server gọi tới, có rủi ro gì?
! Đó là SSRF: kẻ xấu cho server gọi vào mạng nội bộ hoặc \`169.254.169.254\` để lấy thông tin cloud. Chỉ cho phép domain trong danh sách và giao thức \`https\`, kiểm tra IP sau khi phân giải DNS và chặn IP nội bộ, không tự đi theo redirect. Giới hạn thời gian, dung lượng và chặn thêm ở tầng mạng.
# hr
* Bạn hãy giới thiệu bản thân?
! Nói 1 phút, theo thứ tự: hiện tại làm gì, bao nhiêu năm → dự án chính và công nghệ → một điều làm tốt có kết quả cụ thể → vì sao quan tâm vị trí này. ¶ Chỉ nói thứ liên quan tới công việc, không đọc lại CV. Kết thúc ở điểm mạnh nhất, vì họ thường hỏi tiếp ngay chỗ đó.
* Vì sao bạn muốn chuyển việc?
! Nói về điều mình muốn hướng tới, không chê công ty cũ. Ví dụ: muốn làm hệ thống lớn hơn, muốn chịu trách nhiệm nhiều hơn. ¶ Lý do phải khớp với vị trí đang ứng tuyển. ¶ Nói thật và ngắn gọn, vì họ thường hỏi thêm một, hai câu.
? Điểm yếu của bạn là gì?
! Chọn một điểm yếu thật nhưng không phải thứ cốt lõi của vị trí, rồi nói bạn đang sửa ra sao. ¶ Ví dụ: ước lượng thời gian hay bị thiếu, nên giờ chia nhỏ việc và ghi lại thời gian thật để so. ¶ Tránh kiểu "em quá cầu toàn", người phỏng vấn nghe rất nhiều rồi.
? Mức lương mong muốn của bạn?
! Tìm hiểu mặt bằng trước cho mức Middle và công nghệ của mình. ¶ Có thể hỏi ngược khoảng lương của vị trí. Nếu phải nói trước thì đưa một khoảng, trong đó mức thấp nhất là mức bạn vẫn vui vẻ nhận. ¶ Hỏi rõ lương gross hay net, thử việc bao nhiêu phần trăm, thưởng và bảo hiểm đóng theo mức nào.
? Mục tiêu của bạn trong 2-3 năm tới?
! Nói hướng đi hợp với công ty: nắm chắc phần mình phụ trách, tự thiết kế được một module lớn, hướng dẫn người mới. ¶ Kèm việc đang làm để tới đó, ví dụ đang tự học gì, xây dự án gì. ¶ Không cần hứa ở lại bao nhiêu năm.
* Bạn có câu hỏi nào cho công ty không?
! Luôn nên có 2-3 câu. Ví dụ: ¶ 1. Team có bao nhiêu người, em sẽ làm phần nào trước? ¶ 2. Quy trình review code và deploy ra sao? ¶ 3. Sau thử việc, thế nào là làm tốt? ¶ 4. Khó khăn lớn nhất của hệ thống hiện tại là gì? ¶ Đừng hỏi thứ đã có sẵn trên trang tuyển dụng.
# other
* Login xong em lưu token ở đâu?
! Em tách hai loại. Access token sống ngắn (5-15 phút) thì giữ trong biến của app. Refresh token thì server đặt vào cookie \`HttpOnly\`, \`Secure\`, \`SameSite\`, JavaScript không đọc được. ¶ Em không để ở \`localStorage\`, vì trang dính mã độc (XSS) là nó đọc và gửi token đi được ngay. ¶ Tải lại trang thì access token mất, app gọi API làm mới, cookie tự gửi kèm và nhận access token mới. ¶ Đổi lại, dùng cookie thì phải chống CSRF. Phía server lưu refresh token (nên lưu bản băm) để thu hồi được khi user đăng xuất.
# backend
* API là gì?
! API là cách một phần mềm cho phần mềm khác gọi vào mình theo quy ước định sẵn: gọi địa chỉ nào, gửi gì, nhận lại gì. ¶ Bên gọi chỉ cần biết quy ước, không cần biết bên trong chạy ra sao. Vì vậy sửa code bên trong thoải mái, miễn giữ nguyên quy ước. ¶ Ví dụ: app gọi \`POST /orders\` của backend để tạo đơn, backend lại gọi API của cổng thanh toán để thu tiền.
* REST là gì, thế nào là một API đúng kiểu REST?
! REST là phong cách thiết kế API xoay quanh tài nguyên. ¶ 1. URL là danh từ: \`/users/1\`, không phải \`/getUser\`. ¶ 2. Hành động thể hiện bằng method: \`GET\` đọc, \`POST\` tạo, \`PUT\` thay cả, \`PATCH\` sửa một phần, \`DELETE\` xóa. ¶ 3. Stateless: mỗi request tự mang đủ thông tin, server không nhớ request trước. ¶ 4. Dùng đúng mã trạng thái HTTP. ¶ Dữ liệu thường là JSON nhưng REST không bắt buộc.
? CRUD là gì, tương ứng với HTTP và SQL thế nào?
! CRUD là bốn thao tác cơ bản với dữ liệu: ¶ 1. Create: \`POST\`, \`INSERT\`. ¶ 2. Read: \`GET\`, \`SELECT\`. ¶ 3. Update: \`PUT\` hoặc \`PATCH\`, \`UPDATE\`. ¶ 4. Delete: \`DELETE\`, \`DELETE\`. ¶ Làm thật thì còn phải lo kiểm tra dữ liệu vào, phân quyền, phân trang và hai người cùng sửa một bản ghi.
* HTTP và HTTPS khác nhau thế nào?
! HTTP gửi dữ liệu dạng chữ thường, ai đứng giữa đường truyền cũng đọc và sửa được, kể cả mật khẩu. ¶ HTTPS là HTTP chạy trong kết nối TLS, cho ba thứ: ¶ 1. Mã hóa: người ở giữa không đọc được. ¶ 2. Toàn vẹn: bị sửa là phát hiện ra. ¶ 3. Xác thực: chứng chỉ chứng minh đúng là server của domain đó. ¶ Cổng mặc định: HTTP là 80, HTTPS là 443.
? Một HTTP request gồm những gì?
! Bốn phần: ¶ 1. Method: muốn làm gì, ví dụ \`GET\`, \`POST\`. ¶ 2. URL: địa chỉ tài nguyên và query param. ¶ 3. Header: thông tin kèm theo, ví dụ \`Authorization\`, \`Content-Type\`, \`Accept\`. ¶ 4. Body: dữ liệu gửi lên, thường có ở \`POST\`, \`PUT\`, \`PATCH\`. ¶ Trong Spring lấy ra bằng \`@PathVariable\`, \`@RequestParam\`, \`@RequestHeader\`, \`@RequestBody\`.
? HTTP response gồm những gì, các nhóm mã trạng thái có nghĩa gì?
! Response có mã trạng thái, header và body. ¶ Các nhóm mã: ¶ 1. 2xx là thành công: 200, 201 đã tạo, 204 không có nội dung. ¶ 2. 3xx là chuyển hướng: 301, 302, 304 dùng lại bản cache. ¶ 3. 4xx là lỗi phía client: 400, 401, 403, 404, 409, 429. ¶ 4. 5xx là lỗi phía server: 500, 502, 503, 504. ¶ Phân biệt đúng 4xx và 5xx thì client mới biết nên sửa request hay thử lại.
* Middleware là gì, trong Spring thì tương ứng với gì?
! Middleware là lớp nằm giữa request và phần xử lý chính, dùng cho việc chung của nhiều API: ghi log, kiểm tra đăng nhập, kiểm tra dữ liệu, giới hạn số lần gọi. ¶ Nhờ đó code nghiệp vụ không phải lặp lại các việc này. Mỗi lớp có thể cho đi tiếp hoặc chặn và trả lời luôn. ¶ Trong Spring tương ứng là \`Filter\`, \`HandlerInterceptor\` và AOP.
* SQL và NoSQL khác nhau thế nào, chọn loại nào?
! SQL lưu dạng bảng, cấu trúc rõ ràng, có JOIN và transaction mạnh. Ví dụ: MySQL, PostgreSQL. ¶ NoSQL có nhiều kiểu: document (MongoDB), key-value (Redis), cột rộng (Cassandra), đồ thị (Neo4j). Cấu trúc linh hoạt, dễ chia ra nhiều máy, đổi lại JOIN và transaction thường hạn chế hơn. ¶ Mặc định em chọn SQL cho dữ liệu nghiệp vụ như đơn hàng, thanh toán. Chỉ thêm NoSQL khi có lý do rõ: cache, dữ liệu không cố định cấu trúc, lượng ghi rất lớn.
* ORM là gì, có lợi và hại gì?
! ORM nối class với bảng, object với dòng, để mình làm việc bằng object và nó tự sinh SQL. Trong Java là JPA với Hibernate. ¶ Lợi: viết nhanh, ít SQL lặp lại, có sẵn cache cấp 1 và kiểm tra thay đổi, tham số được truyền an toàn. ¶ Hại: dễ dính N+1, SQL sinh ra khó lường, xử lý hàng loạt chậm. ¶ Em dùng ORM cho thao tác thường ngày, còn báo cáo phức tạp thì viết QueryDSL hoặc SQL thuần.
* Session là gì, khác token ở đâu?
! Session: đăng nhập xong, server lưu trạng thái và đưa cho trình duyệt một mã session trong cookie. Mỗi request gửi kèm mã, server tra ra là ai. ¶ Token như JWT: thông tin nằm ngay trong token, server chỉ kiểm tra chữ ký, không cần tra kho. ¶ Session dễ hủy ngay nhưng cần kho chung khi có nhiều server. Token dễ mở rộng và hợp với app mobile, nhưng khó thu hồi trước hạn.
? Token dùng để làm gì trong xác thực?
! Sau khi đăng nhập, server cấp một chuỗi gọi là token. Các request sau gửi kèm \`Authorization: Bearer <token>\` thay cho gửi lại mật khẩu. ¶ Có hai kiểu: ¶ 1. Tự chứa thông tin như JWT: gồm header, payload, chữ ký, server tự kiểm tra được. ¶ 2. Chuỗi ngẫu nhiên: server phải tra kho mới biết là của ai, đổi lại thu hồi được ngay. ¶ Ai cầm token đều dùng được, nên phải đi qua HTTPS và có hạn ngắn.
* Authentication là gì, có những cách nào?
! Authentication là xác thực: trả lời câu "bạn là ai?". ¶ Các cách hay gặp: mật khẩu, mã OTP, đăng nhập qua Google hoặc SSO, passkey, và API key hay chứng chỉ cho service gọi nhau. ¶ An toàn hơn thì kết hợp hai yếu tố khác loại: thứ bạn biết (mật khẩu) và thứ bạn có (điện thoại). ¶ Trong Spring Security, \`AuthenticationManager\` kiểm tra, đúng thì lưu kết quả vào \`SecurityContext\`.
* Authorization là gì, khác authentication thế nào?
! Authorization là phân quyền: trả lời câu "bạn được làm gì?". Nó chạy sau authentication, vì phải biết là ai trước đã. ¶ Ví dụ: nhân viên đăng nhập đúng nhưng bấm xóa user thì bị chặn. ¶ Chưa xác thực thì trả 401, đã xác thực mà thiếu quyền thì trả 403. ¶ Trong Spring kiểm tra theo đường dẫn ở \`SecurityFilterChain\`, hoặc theo method bằng \`@PreAuthorize\`.
* Cache là gì, khi nào nên dùng?
! Cache là lưu tạm kết quả ở chỗ đọc nhanh, thường là RAM, để lần sau khỏi hỏi DB. Có sẵn là hit, không có là miss: đọc DB rồi lưu vào cache. ¶ Nên dùng khi dữ liệu đọc nhiều, ít đổi và chấp nhận cũ một chút, ví dụ danh mục, cấu hình, sản phẩm nổi bật. ¶ Không nên dùng cho số liệu phải đúng tuyệt đối lúc trừ tiền, trừ kho. ¶ Phần khó là làm mới: thường đặt TTL và xóa cache khi dữ liệu đổi.
? Load Balancer là gì, chia request theo cách nào?
! Load balancer đứng trước nhiều server và chia request cho chúng, để không máy nào quá tải và một máy chết thì hệ thống vẫn chạy. ¶ Các cách chia: ¶ 1. Round robin: lần lượt từng máy. ¶ 2. Least connections: máy đang ít kết nối nhất. ¶ 3. Theo trọng số: máy mạnh nhận nhiều hơn. ¶ 4. Theo IP hoặc cookie: một user luôn vào một máy. ¶ Nó gọi health check định kỳ để ngừng gửi vào máy hỏng.
* Docker là gì, container khác máy ảo thế nào?
! Docker đóng gói ứng dụng cùng thư viện và môi trường vào một image. Chạy image lên thì thành container, máy nào cũng chạy giống nhau. ¶ Máy ảo có cả hệ điều hành riêng nên nặng, khởi động lâu. Container dùng chung nhân của máy chủ nên nhẹ, khởi động thường chỉ vài giây. ¶ Đổi lại, container cách ly kém hơn máy ảo.
* Microservices là gì, khi nào không nên dùng?
! Microservices chia hệ thống thành nhiều service nhỏ theo nghiệp vụ, ví dụ user, đơn hàng, thanh toán. Mỗi service có DB riêng, deploy và mở rộng riêng. ¶ Đổi lại phải lo: gọi qua mạng có thể lỗi, dữ liệu nằm nhiều nơi, theo dõi và vận hành khó hơn. ¶ Không nên dùng khi team nhỏ, sản phẩm mới hoặc chưa rõ ranh giới nghiệp vụ. Lúc đó làm monolith chia module rõ ràng trước, cần thì tách sau.
? Webhook là gì, khác polling thế nào?
! Webhook là bên kia chủ động gọi API của mình khi có sự kiện. Ví dụ: thanh toán xong, cổng thanh toán gửi \`POST\` tới địa chỉ mình đã đăng ký. ¶ Polling là mình hỏi lại định kỳ "xong chưa?", tốn request và biết chậm. ¶ Webhook nhanh và nhẹ hơn, nhưng có thể đến trễ, đến hai lần hoặc không đến. ¶ Vì vậy phải kiểm tra chữ ký, xử lý trùng theo mã sự kiện và có job hỏi lại để đối soát.
* Queue dùng để làm gì trong backend?
! Queue là hàng đợi công việc: bên gửi bỏ việc vào rồi trả lời user ngay, worker lấy ra làm sau. ¶ Hợp với việc chậm hoặc không cần kết quả liền: gửi email, xuất báo cáo, xử lý ảnh. ¶ Lợi: API phản hồi nhanh, chịu được lúc tải tăng vọt vì việc xếp hàng chờ, và worker lỗi thì làm lại được. ¶ Đổi lại phải xử lý việc bị chạy hai lần, và theo dõi hàng đợi có bị dồn không.
? Rate limiting là gì, đặt ở đâu?
! Là giới hạn số request trong một khoảng thời gian, ví dụ 100 lần mỗi phút. Vượt quá thì trả 429, kèm \`Retry-After\` để client biết khi nào gọi lại. ¶ Dùng để chống dò mật khẩu, chống spam, giữ hệ thống không quá tải và chia đều tài nguyên. ¶ Thường đặt ở API Gateway hoặc Nginx. Giới hạn theo nghiệp vụ, như số lần gửi OTP, thì đặt trong app. ¶ Có nhiều server thì đếm chung ở Redis.
* Timeout là gì, vì sao gọi bên ngoài phải đặt timeout?
! Timeout là thời gian chờ tối đa, quá thì hủy. ¶ Không đặt thì bên kia treo là thread của mình treo theo. Nhiều request như vậy sẽ dùng hết thread và làm sập cả những API không liên quan. ¶ Có hai loại chính: connect timeout là chờ kết nối, thường 1-3 giây; read timeout là chờ dữ liệu, đặt theo thời gian phản hồi thật của bên kia. ¶ Timeout không có nghĩa là thất bại: bên kia có thể đã làm xong. Nên tra lại trạng thái hoặc dùng khóa idempotency trước khi thử lại.
`;
