import Footer from "../components/common/Footer";
import ReviewSlider from "../components/common/ReviewSlider";
import ContactDetails from "../components/core/ContactUsPage/ContactDetails";
import ContactForm from "../components/core/ContactUsPage/ContactForm";

const ContactUs = () => {
  return (
    <div>
      <div className="mx-auto mt-20 text-white flex flex-col w-11/12 max-w-maxContent justify-between gap-10 lg:flex-row">
        <div className="lg:w-[40%]">
          {/* contact details */}
          <ContactDetails/>
        </div>

        <div className="lg:w-[60%]">
          {/* contact form */}
          <ContactForm/>
        </div>
      </div>

      <div className="relative mx-auto my-20 flex w-11/12 max-w-maxContent flex-col items-center justify-between gap-8 bg-richblack-900 text-white">
        {/* reviews from other learners */}
        <h1 className="text-center text-4xl font-semibold mt-8">Reviews from others learners</h1>
        <ReviewSlider/>
      </div>

      <Footer/>
    </div>
  )
}

export default ContactUs;
