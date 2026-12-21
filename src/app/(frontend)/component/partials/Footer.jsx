import React from "react";
import styles from "@/app/(frontend)/assets/style/partials/footer.module.css";
import logo from "@/app/(frontend)/assets/images/logo.png";
import Image from "next/image";
import mailbox from "@/app/(frontend)/assets/images/icons/mailbox.svg";
import location from "@/app/(frontend)/assets/images/icons/location.svg";
import call from "@/app/(frontend)/assets/images/icons/call.svg";
import Link from "next/link";

// import { FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className={` ${styles.footer}`}>
      <div className="frame-1200">
        <div className={styles.container}>
          {/* Left Section */}

          {/* Links Section */}
          <div className={styles.linksWrapper}>
            <div className={styles.about}>
              <Image src={logo} alt="logo" />
              <p>
                Established in 2014, Website Development Agency is a leading web
                design and development agency in Dubai, UAE, delivering
                innovative and custom web design solutions for startups, SMEs,
                and Large-scale enterprises.
              </p>
              <div className={styles.socialLinks}>
                <Link
                  href="https://www.facebook.com/websitedevelopmentagency/"
                  target="_blank"
                  className={styles.socialIcon}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M18.77,7.46H14.5v-1.9c0-.9.6-1.1,1-1.1h3V.35L14.17.35A5.15,5.15,0,0,0,8.71,5.64V7.46H5.83v4.29H8.71V23.65h5.79V11.75h3.92Z" />
                  </svg>
                </Link>
                <Link
                  href="https://www.linkedin.com/company/website-development-agency-uae/"
                  target="_blank"
                  className={styles.socialIcon}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M22.23,0H1.77C.8,0,0,.77,0,1.72V22.28C0,23.23.8,24,1.77,24H22.23c.97,0,1.77-.77,1.77-1.72V1.72C24,.77,23.2,0,22.23,0ZM7.12,20.45H3.56V9h3.56ZM5.34,7.43a2.06,2.06,0,1,1,2.06-2.06A2.06,2.06,0,0,1,5.34,7.43ZM20.45,20.45H16.89V14.89c0-1.33-.03-3.03-1.85-3.03s-2.13,1.44-2.13,2.94v5.65H9.35V9h3.41v1.56h.05a3.75,3.75,0,0,1,3.37-1.85c3.6,0,4.27,2.37,4.27,5.45v6.29Z" />
                  </svg>
                </Link>
              </div>
            </div>
            <div>
              <h4>INDUSTRIES</h4>
              <ul>
                <li>
                  <Link href="/healthcare-web-development">
                    Healthcare Websites
                  </Link>
                </li>
                <li>
                  <Link href="/travel-web-development">Travel Websites</Link>
                </li>
                <li>
                  <Link href="/real-estate-web-development">
                    Real Estate Websites
                  </Link>
                </li>
                <li>
                  <Link href="/e-commerce-web-development">
                    E-commerce Websites
                  </Link>
                </li>
                <li>
                  <Link href="/corporate-web-development">
                    Corporate Websites
                  </Link>
                </li>
                <li>
                  <Link href="/portfolio-web-development">
                    Portfolio Websites
                  </Link>
                </li>
                <li>
                  <Link href="/technology-web-development">
                    Tech Startup Websites
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>INDUSTRIES</h4>
              <ul>
                <li>
                  <Link href="/accountant-website-development">
                    Accountant Websites
                  </Link>
                </li>
                <li>
                  <Link href="/automotive-website-development">
                    Automotive Websites
                  </Link>
                </li>
                <li>
                  <Link href="/construction-website-design">
                    Construction Websites
                  </Link>
                </li>
                <li>
                  <Link href="/expert-dentist-website-development">
                    Dental Websites
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>ABOUT</h4>
              <ul>
                <li>
                  <Link href="/about-us">About Us</Link>
                </li>
                <li>
                  <Link href="/case-studies">Portfolio</Link>
                </li>
                <li>
                  <Link href="/cost-calculator">Cost Calculator</Link>
                </li>
                <li>
                  <Link href="/contact-us">Contact Us</Link>
                </li>
                <li>
                  <Link href="/blog">Latest Blogs</Link>
                </li>
                <li>
                  <Link href="/careers">Careers</Link>
                </li>
              </ul>
            </div>
          </div>
          <div className={styles.linksWrapper2}>
            <div className={`${styles.contact} mt-20`}>
              <Link
                href={"mailto:info@websitedevelopmentagency.ae"}
                className="flex gap-x-10 items-center"
              >
                <Image src={mailbox} alt="mailbox" width={30} height={30} />{" "}
                info@websitedevelopmentagency.ae
              </Link>
              <Link
                href={"tel:+971 52 283 1655"}
                className="flex gap-x-10 items-center"
              >
                <Image src={call} alt="call" width={30} height={30} /> +971 52
                283 1655
              </Link>
              <Link
                href="https://share.google/4E4xbowLE5MLIu3sm"
                className="flex gap-x-10 items-start"
              >
                <Image src={location} alt="location" width={30} height={30} />{" "}
                {`G6, Al Meheri Plaza, opp DBC Building, Al Khabaisi Area, Deira Dubai - 81577`}
              </Link>
            </div>
            <div className={styles.cities}>
              <div>
                <h4>CITIES WE SERVE</h4>
                <ul>
                  <li>
                    <Link href="/">Dubai</Link>
                  </li>
                  <li>
                    <Link href="/website-development-in-abu-dhabi">
                      Abu Dhabi
                    </Link>
                  </li>
                  <li>
                    <Link href="/website-development-in-sharjah">Sharjah</Link>
                  </li>
                  <li>
                    <Link href="/website-development-in-ajman">Ajman</Link>
                  </li>
                  <li>
                    <Link href="/website-development-in-ras-al-khaimah">
                      Ras Al Khaimah
                    </Link>
                  </li>
                </ul>
              </div>

              <ul>
                <li>
                  <Link href="/website-development-in-fujairah">Fujairah</Link>
                </li>
                <li>
                  <Link href="/website-development-in-umm-al-quwain">
                    Umm Al Quwain
                  </Link>
                </li>
                <li>
                  <Link href="/website-development-in-al-ain">Al Ain</Link>
                </li>
              </ul>
            </div>

            <div className={styles.legal}>
              <h4>LEGAL</h4>
              <ul>
                <li>
                  <Link href="/privacy-policy">Privacy Policy</Link>
                </li>
                <li>
                  <Link href="/terms-and-conditions">Terms & Conditions</Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className={styles.bottom}>
          <p>© 2014-2025 Website Development Agency. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
