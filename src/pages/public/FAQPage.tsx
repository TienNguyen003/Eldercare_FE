import { useState } from 'react';
import {
  Box, Container, Typography, Accordion, AccordionSummary, AccordionDetails, Chip, Button,
} from '@mui/material';
import { ExpandMore, Phone, Email } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useI18n } from '../../i18n';
import PageHero from '../../components/public/PageHero';

function getFaqs(language: string) {
  if (language === 'en') {
    return [
      { category: 'Services', q: 'What services does ElderCare provide?', a: 'ElderCare provides comprehensive elderly care including 24/7 health monitoring, medication management, personalized care plans, caregiver scheduling, and family connection.' },
      { category: 'Services', q: 'Is the service available 24/7?', a: 'Yes. Our health monitoring and alert system runs 24/7. On-site care hours depend on the package you choose.' },
      { category: 'Services', q: 'Can I try before subscribing?', a: 'Yes. We offer a 30-day free trial for new customers. Sign up to experience the full service.' },
      { category: 'Payment', q: 'What packages are available and how much do they cost?', a: 'We offer 3 main packages: Basic (2,500,000 VND/month), Standard (5,000,000 VND/month) and Premium (8,000,000 VND/month). See details on the Services page.' },
      { category: 'Payment', q: 'What payment methods are accepted?', a: 'We accept bank transfer, credit/debit cards, and popular e-wallets such as MoMo and ZaloPay.' },
      { category: 'Payment', q: 'Can I cancel the contract at any time?', a: 'Yes. You can cancel with 30 days notice before the next billing cycle. No penalty fee applies.' },
      { category: 'Technical', q: 'Which devices are supported?', a: 'ElderCare works on web browsers and has iOS and Android apps. Data syncs across all devices.' },
      { category: 'Technical', q: 'Is health data secure?', a: 'We use SSL/TLS encryption, store data on secure servers and comply with personal data protection regulations.' },
      { category: 'Technical', q: 'Who do I contact for technical issues?', a: 'Contact our support team via hotline 1800 1234 (free) or email support@eldercare.vn. We respond within 2 business hours.' },
      { category: 'Staff', q: 'How are caregivers trained?', a: 'All caregivers have professional certificates, at least 2 years of experience, and complete ElderCare’s 120-hour training program before starting work.' },
      { category: 'Staff', q: 'Can I choose a caregiver?', a: 'Yes. You can review profiles and choose a suitable caregiver. You may also request a change if not satisfied.' },
    ];
  }
  return [
    { category: 'Dịch vụ', q: 'ElderCare cung cấp những dịch vụ gì?', a: 'ElderCare cung cấp dịch vụ chăm sóc người cao tuổi toàn diện bao gồm: theo dõi sức khỏe 24/7, quản lý thuốc, lập kế hoạch chăm sóc cá nhân hóa, phân công nhân viên chăm sóc, và kết nối gia đình.' },
    { category: 'Dịch vụ', q: 'Dịch vụ có hoạt động 24/7 không?', a: 'Có, hệ thống giám sát sức khỏe và cảnh báo hoạt động 24/7. Nhân viên chăm sóc trực tiếp có lịch làm việc theo ca, tùy gói dịch vụ bạn chọn.' },
    { category: 'Dịch vụ', q: 'Tôi có thể dùng thử trước khi đăng ký không?', a: 'Có, chúng tôi cung cấp gói dùng thử miễn phí 30 ngày cho khách hàng mới. Đăng ký ngay để trải nghiệm đầy đủ tính năng.' },
    { category: 'Thanh toán', q: 'Có những gói dịch vụ nào và giá bao nhiêu?', a: 'Chúng tôi có 3 gói chính: Cơ bản (2.500.000đ/tháng), Tiêu chuẩn (5.000.000đ/tháng), và Cao cấp (8.000.000đ/tháng). Xem chi tiết tại trang Dịch vụ.' },
    { category: 'Thanh toán', q: 'Phương thức thanh toán nào được chấp nhận?', a: 'Chúng tôi chấp nhận thanh toán qua chuyển khoản ngân hàng, thẻ tín dụng/ghi nợ, và các ví điện tử phổ biến như MoMo, ZaloPay.' },
    { category: 'Thanh toán', q: 'Có thể hủy hợp đồng bất kỳ lúc nào không?', a: 'Có, bạn có thể hủy hợp đồng với thông báo trước 30 ngày. Chúng tôi hoàn lại phí theo tỷ lệ thời gian chưa sử dụng.' },
    { category: 'Kỹ thuật', q: 'Thiết bị nào được hỗ trợ?', a: 'ElderCare hoạt động trên trình duyệt web và ứng dụng di động (iOS, Android). Dữ liệu đồng bộ trên tất cả thiết bị.' },
    { category: 'Kỹ thuật', q: 'Dữ liệu sức khỏe có được bảo mật không?', a: 'Chúng tôi sử dụng mã hóa SSL/TLS, lưu trữ dữ liệu trên máy chủ bảo mật cao và tuân thủ các quy định về bảo vệ dữ liệu cá nhân.' },
    { category: 'Kỹ thuật', q: 'Khi có sự cố kỹ thuật thì liên hệ ai?', a: 'Bạn có thể liên hệ đội hỗ trợ kỹ thuật qua hotline 1800 1234 (miễn phí) hoặc email support@eldercare.vn. Chúng tôi phản hồi trong vòng 2 giờ làm việc.' },
    { category: 'Nhân viên', q: 'Nhân viên chăm sóc được đào tạo như thế nào?', a: 'Tất cả nhân viên đều có chứng chỉ chuyên môn, kinh nghiệm tối thiểu 2 năm và được đào tạo thêm bởi ElderCare về quy trình chăm sóc người cao tuổi.' },
    { category: 'Nhân viên', q: 'Tôi có được chọn nhân viên chăm sóc không?', a: 'Có, bạn có thể xem hồ sơ nhân viên và chọn người phù hợp. Chúng tôi cũng hỗ trợ thay đổi nhân viên nếu bạn không hài lòng.' },
  ];
}

export default function FAQPage() {
  const { t, language } = useI18n();
  const [expanded, setExpanded] = useState<string | false>(false);
  const navigate = useNavigate();
  const faqs = getFaqs(language);

  return (
    <Box>
      <PageHero
        chip={t('pages.faq.chip')}
        title={t('pages.faq.title')}
        subtitle={t('pages.faq.subtitle')}
        image="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=75"
        fallback="https://images.unsplash.com/photo-1516733968668-dbdce39c4651?auto=format&fit=crop&w=1600&q=75"
        fade="linear-gradient(to bottom, rgba(15,23,42,0.55) 0%, rgba(15,23,42,0.72) 100%)"
      />

      <Container maxWidth="md" sx={{ py: 6 }}>
        {faqs.map((faq, i) => {
          const key = `faq-${i}`;
          const showCategory = i === 0 || faqs[i - 1].category !== faq.category;
          return (
            <Box key={key}>
              {showCategory && (
                <Chip label={faq.category} size="small"
                  sx={{ mt: i > 0 ? 3 : 0, mb: 1.5, bgcolor: '#EDF3EF', color: '#557C68', fontWeight: 700 }} />
              )}
              <Accordion
                expanded={expanded === key}
                onChange={(_, open) => setExpanded(open ? key : false)}
                disableGutters elevation={0}
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '10px !important', mb: 1, '&:before': { display: 'none' } }}
              >
                <AccordionSummary expandIcon={<ExpandMore />}>
                  <Typography fontWeight={600} fontSize={14.5}>{faq.q}</Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography color="text.secondary" fontSize={14} lineHeight={1.8}>{faq.a}</Typography>
                </AccordionDetails>
              </Accordion>
            </Box>
          );
        })}

        <Box sx={{ mt: 6, p: 4, borderRadius: 3, bgcolor: '#F7F8F5', border: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
          <Typography fontWeight={700} fontSize={18} mb={1}>{t('pages.faq.more')}</Typography>
          <Typography color="text.secondary" fontSize={14} mb={2.5}>{t('pages.faq.moreDesc')}</Typography>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button variant="outlined" startIcon={<Phone />} href="tel:18001234">{t('pages.faq.call')}</Button>
            <Button variant="contained" startIcon={<Email />} onClick={() => navigate('/contact')}
              sx={{ background: 'linear-gradient(135deg,#557C68,#739886)' }}>
              {t('pages.faq.email')}
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
