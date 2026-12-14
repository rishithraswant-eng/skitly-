// Indian universities, institutes and well-known colleges for the institution search.
// Format per line: Name|City, State|extra search terms (optional).
// Acronyms are derived automatically (e.g. "Indian Institute of Technology Bombay" -> "iitb").
// Not exhaustive: India has ~1,100 universities and 40,000+ colleges; free text is always accepted.
const RAW = `Indian Institute of Science (IISc)|Bengaluru, Karnataka|iisc bangalore
Indian Institute of Technology Bombay (IIT Bombay)|Mumbai, Maharashtra|iitb powai
Indian Institute of Technology Delhi (IIT Delhi)|New Delhi, Delhi|iitd
Indian Institute of Technology Madras (IIT Madras)|Chennai, Tamil Nadu|iitm
Indian Institute of Technology Kanpur (IIT Kanpur)|Kanpur, Uttar Pradesh|iitk
Indian Institute of Technology Kharagpur (IIT Kharagpur)|Kharagpur, West Bengal|iitkgp
Indian Institute of Technology Roorkee (IIT Roorkee)|Roorkee, Uttarakhand|iitr
Indian Institute of Technology Guwahati (IIT Guwahati)|Guwahati, Assam|iitg
Indian Institute of Technology Hyderabad (IIT Hyderabad)|Hyderabad, Telangana|iith
Indian Institute of Technology Indore (IIT Indore)|Indore, Madhya Pradesh|iiti
Indian Institute of Technology (BHU) Varanasi (IIT BHU)|Varanasi, Uttar Pradesh|iit bhu
Indian Institute of Technology (ISM) Dhanbad (IIT Dhanbad)|Dhanbad, Jharkhand|iit ism
Indian Institute of Technology Ropar (IIT Ropar)|Rupnagar, Punjab|
Indian Institute of Technology Bhubaneswar (IIT Bhubaneswar)|Bhubaneswar, Odisha|
Indian Institute of Technology Gandhinagar (IIT Gandhinagar)|Gandhinagar, Gujarat|iitgn
Indian Institute of Technology Jodhpur (IIT Jodhpur)|Jodhpur, Rajasthan|
Indian Institute of Technology Patna (IIT Patna)|Patna, Bihar|
Indian Institute of Technology Mandi (IIT Mandi)|Mandi, Himachal Pradesh|
Indian Institute of Technology Tirupati (IIT Tirupati)|Tirupati, Andhra Pradesh|
Indian Institute of Technology Palakkad (IIT Palakkad)|Palakkad, Kerala|
Indian Institute of Technology Jammu (IIT Jammu)|Jammu, Jammu and Kashmir|
Indian Institute of Technology Dharwad (IIT Dharwad)|Dharwad, Karnataka|
Indian Institute of Technology Bhilai (IIT Bhilai)|Bhilai, Chhattisgarh|
Indian Institute of Technology Goa (IIT Goa)|Ponda, Goa|
National Institute of Technology Tiruchirappalli (NIT Trichy)|Tiruchirappalli, Tamil Nadu|nitt
National Institute of Technology Karnataka (NIT Surathkal)|Surathkal, Karnataka|nitk
National Institute of Technology Warangal (NIT Warangal)|Warangal, Telangana|nitw
National Institute of Technology Calicut (NIT Calicut)|Kozhikode, Kerala|nitc
National Institute of Technology Rourkela (NIT Rourkela)|Rourkela, Odisha|nitr
Motilal Nehru National Institute of Technology (MNNIT Allahabad)|Prayagraj, Uttar Pradesh|nit allahabad
Malaviya National Institute of Technology (MNIT Jaipur)|Jaipur, Rajasthan|nit jaipur
Maulana Azad National Institute of Technology (MANIT Bhopal)|Bhopal, Madhya Pradesh|nit bhopal
Visvesvaraya National Institute of Technology (VNIT Nagpur)|Nagpur, Maharashtra|nit nagpur
Sardar Vallabhbhai National Institute of Technology (SVNIT Surat)|Surat, Gujarat|nit surat
National Institute of Technology Kurukshetra (NIT Kurukshetra)|Kurukshetra, Haryana|
National Institute of Technology Durgapur (NIT Durgapur)|Durgapur, West Bengal|
National Institute of Technology Jamshedpur (NIT Jamshedpur)|Jamshedpur, Jharkhand|
National Institute of Technology Silchar (NIT Silchar)|Silchar, Assam|
National Institute of Technology Hamirpur (NIT Hamirpur)|Hamirpur, Himachal Pradesh|
Dr. B. R. Ambedkar National Institute of Technology (NIT Jalandhar)|Jalandhar, Punjab|
National Institute of Technology Patna (NIT Patna)|Patna, Bihar|
National Institute of Technology Raipur (NIT Raipur)|Raipur, Chhattisgarh|
National Institute of Technology Srinagar (NIT Srinagar)|Srinagar, Jammu and Kashmir|
National Institute of Technology Agartala (NIT Agartala)|Agartala, Tripura|
National Institute of Technology Delhi (NIT Delhi)|New Delhi, Delhi|
National Institute of Technology Goa (NIT Goa)|Ponda, Goa|
National Institute of Technology Puducherry (NIT Puducherry)|Karaikal, Puducherry|
National Institute of Technology Meghalaya (NIT Meghalaya)|Shillong, Meghalaya|
National Institute of Technology Manipur (NIT Manipur)|Imphal, Manipur|
National Institute of Technology Mizoram (NIT Mizoram)|Aizawl, Mizoram|
National Institute of Technology Nagaland (NIT Nagaland)|Dimapur, Nagaland|
National Institute of Technology Sikkim (NIT Sikkim)|Ravangla, Sikkim|
National Institute of Technology Arunachal Pradesh (NIT Arunachal Pradesh)|Jote, Arunachal Pradesh|
National Institute of Technology Uttarakhand (NIT Uttarakhand)|Srinagar Garhwal, Uttarakhand|
National Institute of Technology Andhra Pradesh (NIT Andhra Pradesh)|Tadepalligudem, Andhra Pradesh|
International Institute of Information Technology Hyderabad (IIIT Hyderabad)|Hyderabad, Telangana|iiith
Indraprastha Institute of Information Technology Delhi (IIIT Delhi)|New Delhi, Delhi|iiitd
International Institute of Information Technology Bangalore (IIIT Bangalore)|Bengaluru, Karnataka|iiitb
Indian Institute of Information Technology Allahabad (IIIT Allahabad)|Prayagraj, Uttar Pradesh|iiita
ABV-Indian Institute of Information Technology and Management (IIITM Gwalior)|Gwalior, Madhya Pradesh|iiit gwalior
PDPM Indian Institute of Information Technology, Design and Manufacturing (IIITDM Jabalpur)|Jabalpur, Madhya Pradesh|iiit jabalpur
Indian Institute of Information Technology, Design and Manufacturing (IIITDM Kancheepuram)|Chennai, Tamil Nadu|iiit kancheepuram
Indian Institute of Information Technology, Design and Manufacturing (IIITDM Kurnool)|Kurnool, Andhra Pradesh|iiit kurnool
Indian Institute of Information Technology Guwahati (IIIT Guwahati)|Guwahati, Assam|
Indian Institute of Information Technology Kota (IIIT Kota)|Kota, Rajasthan|
Indian Institute of Information Technology Sri City (IIIT Sri City)|Sri City, Andhra Pradesh|
Indian Institute of Information Technology Vadodara (IIIT Vadodara)|Gandhinagar, Gujarat|
Indian Institute of Information Technology Kalyani (IIIT Kalyani)|Kalyani, West Bengal|
Indian Institute of Information Technology Lucknow (IIIT Lucknow)|Lucknow, Uttar Pradesh|
Indian Institute of Information Technology Dharwad (IIIT Dharwad)|Dharwad, Karnataka|
Indian Institute of Information Technology Kottayam (IIIT Kottayam)|Kottayam, Kerala|
Indian Institute of Information Technology Manipur (IIIT Manipur)|Imphal, Manipur|
Indian Institute of Information Technology Nagpur (IIIT Nagpur)|Nagpur, Maharashtra|
Indian Institute of Information Technology Pune (IIIT Pune)|Pune, Maharashtra|
Indian Institute of Information Technology Ranchi (IIIT Ranchi)|Ranchi, Jharkhand|
Indian Institute of Information Technology Sonepat (IIIT Sonepat)|Sonipat, Haryana|
Indian Institute of Information Technology Una (IIIT Una)|Una, Himachal Pradesh|
Indian Institute of Information Technology Bhopal (IIIT Bhopal)|Bhopal, Madhya Pradesh|
Indian Institute of Information Technology Bhagalpur (IIIT Bhagalpur)|Bhagalpur, Bihar|
Indian Institute of Information Technology Surat (IIIT Surat)|Surat, Gujarat|
Indian Institute of Information Technology Agartala (IIIT Agartala)|Agartala, Tripura|
Indian Institute of Information Technology Raichur (IIIT Raichur)|Raichur, Karnataka|
International Institute of Information Technology Naya Raipur (IIIT Naya Raipur)|Naya Raipur, Chhattisgarh|
International Institute of Information Technology Bhubaneswar (IIIT Bhubaneswar)|Bhubaneswar, Odisha|
Indian Institute of Science Education and Research Pune (IISER Pune)|Pune, Maharashtra|
Indian Institute of Science Education and Research Kolkata (IISER Kolkata)|Mohanpur, West Bengal|
Indian Institute of Science Education and Research Mohali (IISER Mohali)|Mohali, Punjab|
Indian Institute of Science Education and Research Bhopal (IISER Bhopal)|Bhopal, Madhya Pradesh|
Indian Institute of Science Education and Research Thiruvananthapuram (IISER Thiruvananthapuram)|Thiruvananthapuram, Kerala|iiser tvm
Indian Institute of Science Education and Research Tirupati (IISER Tirupati)|Tirupati, Andhra Pradesh|
Indian Institute of Science Education and Research Berhampur (IISER Berhampur)|Berhampur, Odisha|
National Institute of Science Education and Research (NISER)|Bhubaneswar, Odisha|
Indian Institute of Space Science and Technology (IIST)|Thiruvananthapuram, Kerala|
Indian Statistical Institute (ISI Kolkata)|Kolkata, West Bengal|isi
Chennai Mathematical Institute (CMI)|Chennai, Tamil Nadu|
Indian Institute of Engineering Science and Technology Shibpur (IIEST Shibpur)|Howrah, West Bengal|besu
Institute of Chemical Technology (ICT Mumbai)|Mumbai, Maharashtra|udct
Indian Institute of Management Ahmedabad (IIM Ahmedabad)|Ahmedabad, Gujarat|iima
Indian Institute of Management Bangalore (IIM Bangalore)|Bengaluru, Karnataka|iimb
Indian Institute of Management Calcutta (IIM Calcutta)|Kolkata, West Bengal|iimc
Indian Institute of Management Lucknow (IIM Lucknow)|Lucknow, Uttar Pradesh|iiml
Indian Institute of Management Kozhikode (IIM Kozhikode)|Kozhikode, Kerala|iimk
Indian Institute of Management Indore (IIM Indore)|Indore, Madhya Pradesh|
Indian Institute of Management Shillong (IIM Shillong)|Shillong, Meghalaya|
Indian Institute of Management Rohtak (IIM Rohtak)|Rohtak, Haryana|
Indian Institute of Management Ranchi (IIM Ranchi)|Ranchi, Jharkhand|
Indian Institute of Management Raipur (IIM Raipur)|Raipur, Chhattisgarh|
Indian Institute of Management Tiruchirappalli (IIM Trichy)|Tiruchirappalli, Tamil Nadu|
Indian Institute of Management Udaipur (IIM Udaipur)|Udaipur, Rajasthan|
Indian Institute of Management Kashipur (IIM Kashipur)|Kashipur, Uttarakhand|
Indian Institute of Management Nagpur (IIM Nagpur)|Nagpur, Maharashtra|
Indian Institute of Management Visakhapatnam (IIM Visakhapatnam)|Visakhapatnam, Andhra Pradesh|iim vizag
Indian Institute of Management Bodh Gaya (IIM Bodh Gaya)|Bodh Gaya, Bihar|
Indian Institute of Management Amritsar (IIM Amritsar)|Amritsar, Punjab|
Indian Institute of Management Sambalpur (IIM Sambalpur)|Sambalpur, Odisha|
Indian Institute of Management Sirmaur (IIM Sirmaur)|Sirmaur, Himachal Pradesh|
Indian Institute of Management Jammu (IIM Jammu)|Jammu, Jammu and Kashmir|
Indian Institute of Management Mumbai (IIM Mumbai)|Mumbai, Maharashtra|nitie
XLRI - Xavier School of Management (XLRI)|Jamshedpur, Jharkhand|
Faculty of Management Studies, University of Delhi (FMS Delhi)|New Delhi, Delhi|
Indian Institute of Foreign Trade (IIFT)|New Delhi, Delhi|
Management Development Institute (MDI Gurgaon)|Gurugram, Haryana|
S. P. Jain Institute of Management and Research (SPJIMR)|Mumbai, Maharashtra|
Tata Institute of Social Sciences (TISS)|Mumbai, Maharashtra|
All India Institute of Medical Sciences New Delhi (AIIMS Delhi)|New Delhi, Delhi|
All India Institute of Medical Sciences Bhopal (AIIMS Bhopal)|Bhopal, Madhya Pradesh|
All India Institute of Medical Sciences Bhubaneswar (AIIMS Bhubaneswar)|Bhubaneswar, Odisha|
All India Institute of Medical Sciences Jodhpur (AIIMS Jodhpur)|Jodhpur, Rajasthan|
All India Institute of Medical Sciences Patna (AIIMS Patna)|Patna, Bihar|
All India Institute of Medical Sciences Raipur (AIIMS Raipur)|Raipur, Chhattisgarh|
All India Institute of Medical Sciences Rishikesh (AIIMS Rishikesh)|Rishikesh, Uttarakhand|
All India Institute of Medical Sciences Mangalagiri (AIIMS Mangalagiri)|Mangalagiri, Andhra Pradesh|
All India Institute of Medical Sciences Nagpur (AIIMS Nagpur)|Nagpur, Maharashtra|
All India Institute of Medical Sciences Gorakhpur (AIIMS Gorakhpur)|Gorakhpur, Uttar Pradesh|
All India Institute of Medical Sciences Bathinda (AIIMS Bathinda)|Bathinda, Punjab|
All India Institute of Medical Sciences Bilaspur (AIIMS Bilaspur)|Bilaspur, Himachal Pradesh|
All India Institute of Medical Sciences Deoghar (AIIMS Deoghar)|Deoghar, Jharkhand|
All India Institute of Medical Sciences Kalyani (AIIMS Kalyani)|Kalyani, West Bengal|
All India Institute of Medical Sciences Bibinagar (AIIMS Bibinagar)|Bibinagar, Telangana|
All India Institute of Medical Sciences Raebareli (AIIMS Raebareli)|Raebareli, Uttar Pradesh|
All India Institute of Medical Sciences Guwahati (AIIMS Guwahati)|Guwahati, Assam|
Christian Medical College Vellore (CMC Vellore)|Vellore, Tamil Nadu|
Jawaharlal Institute of Postgraduate Medical Education and Research (JIPMER)|Puducherry, Puducherry|
Postgraduate Institute of Medical Education and Research (PGIMER)|Chandigarh, Chandigarh|pgi
Armed Forces Medical College (AFMC)|Pune, Maharashtra|
Maulana Azad Medical College (MAMC)|New Delhi, Delhi|
Lady Hardinge Medical College (LHMC)|New Delhi, Delhi|
Seth GS Medical College and KEM Hospital|Mumbai, Maharashtra|kem gsmc
Grant Government Medical College|Mumbai, Maharashtra|grant medical
Madras Medical College (MMC)|Chennai, Tamil Nadu|
B. J. Government Medical College|Pune, Maharashtra|bjmc
Kasturba Medical College Manipal (KMC Manipal)|Manipal, Karnataka|
St. John's Medical College|Bengaluru, Karnataka|
Vardhman Mahavir Medical College and Safdarjung Hospital (VMMC)|New Delhi, Delhi|
University College of Medical Sciences (UCMS)|New Delhi, Delhi|
University of Delhi (DU)|New Delhi, Delhi|delhi university
Jawaharlal Nehru University (JNU)|New Delhi, Delhi|
Jamia Millia Islamia (JMI)|New Delhi, Delhi|jamia
Banaras Hindu University (BHU)|Varanasi, Uttar Pradesh|
Aligarh Muslim University (AMU)|Aligarh, Uttar Pradesh|
University of Hyderabad (UoH)|Hyderabad, Telangana|hcu central university hyderabad
Pondicherry University|Puducherry, Puducherry|
Visva-Bharati University|Santiniketan, West Bengal|shantiniketan
University of Allahabad|Prayagraj, Uttar Pradesh|
Central University of Kerala|Kasaragod, Kerala|cuk
Central University of Karnataka|Kalaburagi, Karnataka|cuk
Central University of Tamil Nadu|Thiruvarur, Tamil Nadu|cutn
Central University of Rajasthan|Ajmer, Rajasthan|curaj
Central University of Gujarat|Gandhinagar, Gujarat|
Central University of Haryana|Mahendergarh, Haryana|
Central University of Punjab|Bathinda, Punjab|
Central University of Himachal Pradesh|Dharamshala, Himachal Pradesh|
Central University of Jharkhand|Ranchi, Jharkhand|
Central University of South Bihar|Gaya, Bihar|
Central University of Odisha|Koraput, Odisha|
Central University of Kashmir|Ganderbal, Jammu and Kashmir|
Central University of Jammu|Samba, Jammu and Kashmir|
Central University of Andhra Pradesh|Anantapur, Andhra Pradesh|
Assam University|Silchar, Assam|
Tezpur University|Tezpur, Assam|
North-Eastern Hill University (NEHU)|Shillong, Meghalaya|
Manipur University|Imphal, Manipur|
Mizoram University|Aizawl, Mizoram|
Nagaland University|Lumami, Nagaland|
Tripura University|Agartala, Tripura|
Sikkim University|Gangtok, Sikkim|
Rajiv Gandhi University|Itanagar, Arunachal Pradesh|
Hemvati Nandan Bahuguna Garhwal University|Srinagar Garhwal, Uttarakhand|hnbgu
Dr. Harisingh Gour Vishwavidyalaya|Sagar, Madhya Pradesh|sagar university
Guru Ghasidas Vishwavidyalaya|Bilaspur, Chhattisgarh|ggv
Mahatma Gandhi Antarrashtriya Hindi Vishwavidyalaya|Wardha, Maharashtra|
The English and Foreign Languages University (EFLU)|Hyderabad, Telangana|
Maulana Azad National Urdu University (MANUU)|Hyderabad, Telangana|
Babasaheb Bhimrao Ambedkar University (BBAU)|Lucknow, Uttar Pradesh|
Mahatma Gandhi Central University|Motihari, Bihar|
Indira Gandhi National Tribal University|Amarkantak, Madhya Pradesh|igntu
Indira Gandhi National Open University (IGNOU)|New Delhi, Delhi|
Nalanda University|Rajgir, Bihar|
South Asian University|New Delhi, Delhi|
University of Mumbai|Mumbai, Maharashtra|mumbai university mu
Savitribai Phule Pune University (SPPU)|Pune, Maharashtra|pune university
Rashtrasant Tukadoji Maharaj Nagpur University (RTMNU)|Nagpur, Maharashtra|nagpur university
Shivaji University|Kolhapur, Maharashtra|
Dr. Babasaheb Ambedkar Marathwada University|Chhatrapati Sambhajinagar, Maharashtra|bamu aurangabad
SNDT Women's University|Mumbai, Maharashtra|
Dr. Babasaheb Ambedkar Technological University (DBATU)|Lonere, Maharashtra|
Sant Gadge Baba Amravati University|Amravati, Maharashtra|
Kavayitri Bahinabai Chaudhari North Maharashtra University|Jalgaon, Maharashtra|
Swami Ramanand Teerth Marathwada University|Nanded, Maharashtra|
COEP Technological University (College of Engineering Pune)|Pune, Maharashtra|coep
Veermata Jijabai Technological Institute (VJTI)|Mumbai, Maharashtra|
Sardar Patel Institute of Technology (SPIT)|Mumbai, Maharashtra|
Dwarkadas J. Sanghvi College of Engineering (DJSCE)|Mumbai, Maharashtra|dj sanghvi
Thadomal Shahani Engineering College (TSEC)|Mumbai, Maharashtra|
K. J. Somaiya College of Engineering (KJSCE)|Mumbai, Maharashtra|kj somaiya
Somaiya Vidyavihar University|Mumbai, Maharashtra|
Pune Institute of Computer Technology (PICT)|Pune, Maharashtra|
Vishwakarma Institute of Technology (VIT Pune)|Pune, Maharashtra|
Walchand College of Engineering|Sangli, Maharashtra|wce
Government College of Engineering Aurangabad|Chhatrapati Sambhajinagar, Maharashtra|geca
Ramdeobaba University (Shri Ramdeobaba College of Engineering and Management)|Nagpur, Maharashtra|rknec rcoem
Yeshwantrao Chavan College of Engineering (YCCE)|Nagpur, Maharashtra|
Fergusson College|Pune, Maharashtra|
St. Xavier's College Mumbai|Mumbai, Maharashtra|xaviers
MIT World Peace University (MIT-WPU)|Pune, Maharashtra|
MIT Art, Design and Technology University (MIT-ADT)|Pune, Maharashtra|
Vishwakarma University|Pune, Maharashtra|
Dr. D. Y. Patil Vidyapeeth, Pune|Pune, Maharashtra|dy patil
D. Y. Patil University, Navi Mumbai|Navi Mumbai, Maharashtra|dy patil
Ajeenkya D Y Patil University|Pune, Maharashtra|
Bharati Vidyapeeth|Pune, Maharashtra|
Symbiosis International University (SIU)|Pune, Maharashtra|symbiosis sit
Symbiosis Institute of Technology (SIT Pune)|Pune, Maharashtra|
NMIMS (Narsee Monjee Institute of Management Studies)|Mumbai, Maharashtra|svkm mpstme
SVKM's Dwarkadas J. Sanghvi College|Mumbai, Maharashtra|
FLAME University|Pune, Maharashtra|
Sandip University|Nashik, Maharashtra|
Sanjay Ghodawat University|Kolhapur, Maharashtra|
MGM University|Chhatrapati Sambhajinagar, Maharashtra|
Datta Meghe Institute of Higher Education and Research|Wardha, Maharashtra|
ATLAS SkillTech University|Mumbai, Maharashtra|
Vidyalankar Institute of Technology|Mumbai, Maharashtra|
Fr. Conceicao Rodrigues College of Engineering (CRCE)|Mumbai, Maharashtra|
Pillai College of Engineering|Navi Mumbai, Maharashtra|
Cummins College of Engineering for Women|Pune, Maharashtra|mkssss
University of Calcutta|Kolkata, West Bengal|cu calcutta university
Jadavpur University (JU)|Kolkata, West Bengal|
Presidency University, Kolkata|Kolkata, West Bengal|
University of Kalyani|Kalyani, West Bengal|
University of Burdwan|Bardhaman, West Bengal|
Maulana Abul Kalam Azad University of Technology (MAKAUT)|Kolkata, West Bengal|wbut
Vidyasagar University|Midnapore, West Bengal|
University of North Bengal|Siliguri, West Bengal|
West Bengal National University of Juridical Sciences (NUJS)|Kolkata, West Bengal|
St. Xavier's College Kolkata|Kolkata, West Bengal|
St. Xavier's University, Kolkata|Kolkata, West Bengal|
Heritage Institute of Technology|Kolkata, West Bengal|
Institute of Engineering and Management (IEM Kolkata)|Kolkata, West Bengal|uem
University of Engineering and Management (UEM Kolkata)|Kolkata, West Bengal|
Kalyani Government Engineering College (KGEC)|Kalyani, West Bengal|
Haldia Institute of Technology|Haldia, West Bengal|
Techno India University|Kolkata, West Bengal|
Sister Nivedita University|Kolkata, West Bengal|
Adamas University|Kolkata, West Bengal|
Brainware University|Kolkata, West Bengal|
Amity University Kolkata|Kolkata, West Bengal|
Netaji Subhash Engineering College|Kolkata, West Bengal|
University of Madras|Chennai, Tamil Nadu|
Anna University|Chennai, Tamil Nadu|
College of Engineering Guindy (CEG)|Chennai, Tamil Nadu|anna university ceg
Madras Institute of Technology (MIT Chennai)|Chennai, Tamil Nadu|mit anna university
Bharathiar University|Coimbatore, Tamil Nadu|
Bharathidasan University|Tiruchirappalli, Tamil Nadu|
Madurai Kamaraj University|Madurai, Tamil Nadu|
Annamalai University|Chidambaram, Tamil Nadu|
Alagappa University|Karaikudi, Tamil Nadu|
Manonmaniam Sundaranar University|Tirunelveli, Tamil Nadu|
Periyar University|Salem, Tamil Nadu|
Tamil Nadu Agricultural University (TNAU)|Coimbatore, Tamil Nadu|
Vellore Institute of Technology (VIT Vellore)|Vellore, Tamil Nadu|vit university
Vellore Institute of Technology Chennai (VIT Chennai)|Chennai, Tamil Nadu|
SRM Institute of Science and Technology (SRM Kattankulathur)|Chennai, Tamil Nadu|srmist
SASTRA Deemed University|Thanjavur, Tamil Nadu|
Amrita Vishwa Vidyapeetham, Coimbatore|Coimbatore, Tamil Nadu|amrita
Amrita Vishwa Vidyapeetham, Chennai|Chennai, Tamil Nadu|amrita
PSG College of Technology|Coimbatore, Tamil Nadu|psg tech
Coimbatore Institute of Technology (CIT)|Coimbatore, Tamil Nadu|
Kumaraguru College of Technology (KCT)|Coimbatore, Tamil Nadu|
Thiagarajar College of Engineering (TCE)|Madurai, Tamil Nadu|
Sri Sivasubramaniya Nadar College of Engineering (SSN)|Chennai, Tamil Nadu|ssn
Shiv Nadar University Chennai|Chennai, Tamil Nadu|
Sathyabama Institute of Science and Technology|Chennai, Tamil Nadu|
Hindustan Institute of Technology and Science|Chennai, Tamil Nadu|
Kalasalingam Academy of Research and Education|Krishnankoil, Tamil Nadu|
Karunya Institute of Technology and Sciences|Coimbatore, Tamil Nadu|
Saveetha Institute of Medical and Technical Sciences|Chennai, Tamil Nadu|saveetha
Vel Tech Rangarajan Dr. Sagunthala R&D Institute|Chennai, Tamil Nadu|veltech
Sri Ramachandra Institute of Higher Education and Research|Chennai, Tamil Nadu|
Bharath Institute of Higher Education and Research|Chennai, Tamil Nadu|
Dr. M.G.R. Educational and Research Institute|Chennai, Tamil Nadu|
B.S. Abdur Rahman Crescent Institute of Science and Technology|Chennai, Tamil Nadu|crescent
Rajalakshmi Engineering College (REC)|Chennai, Tamil Nadu|
St. Joseph's College of Engineering|Chennai, Tamil Nadu|
Sri Venkateswara College of Engineering (SVCE)|Sriperumbudur, Tamil Nadu|
Easwari Engineering College|Chennai, Tamil Nadu|
Loyola College Chennai|Chennai, Tamil Nadu|
Madras Christian College (MCC)|Chennai, Tamil Nadu|
Stella Maris College|Chennai, Tamil Nadu|
Presidency College Chennai|Chennai, Tamil Nadu|
Bannari Amman Institute of Technology|Sathyamangalam, Tamil Nadu|bit sathy
Kongu Engineering College|Perundurai, Tamil Nadu|
Sri Krishna College of Engineering and Technology|Coimbatore, Tamil Nadu|skcet
Mepco Schlenk Engineering College|Sivakasi, Tamil Nadu|
Government College of Technology Coimbatore (GCT)|Coimbatore, Tamil Nadu|
Tamil Nadu National Law University|Tiruchirappalli, Tamil Nadu|
University of Kerala|Thiruvananthapuram, Kerala|
Cochin University of Science and Technology (CUSAT)|Kochi, Kerala|
University of Calicut|Malappuram, Kerala|
Mahatma Gandhi University, Kottayam|Kottayam, Kerala|mg university
APJ Abdul Kalam Technological University (KTU)|Thiruvananthapuram, Kerala|
Kannur University|Kannur, Kerala|
Kerala Agricultural University|Thrissur, Kerala|
College of Engineering Trivandrum (CET)|Thiruvananthapuram, Kerala|
Government Engineering College Thrissur (GEC Thrissur)|Thrissur, Kerala|
TKM College of Engineering|Kollam, Kerala|
Model Engineering College (MEC)|Kochi, Kerala|
Rajagiri School of Engineering and Technology|Kochi, Kerala|
NSS College of Engineering|Palakkad, Kerala|
Mar Athanasius College of Engineering|Kothamangalam, Kerala|mace
Amrita Vishwa Vidyapeetham, Amritapuri|Kollam, Kerala|amrita
National University of Advanced Legal Studies (NUALS)|Kochi, Kerala|
Bangalore University|Bengaluru, Karnataka|
University of Mysore|Mysuru, Karnataka|
Visvesvaraya Technological University (VTU)|Belagavi, Karnataka|
Karnatak University|Dharwad, Karnataka|
Mangalore University|Mangaluru, Karnataka|
Kuvempu University|Shivamogga, Karnataka|
Tumkur University|Tumakuru, Karnataka|
University of Agricultural Sciences, Bangalore|Bengaluru, Karnataka|uas
National Law School of India University (NLSIU)|Bengaluru, Karnataka|nls
Manipal Academy of Higher Education (MAHE)|Manipal, Karnataka|manipal mit
Manipal Institute of Technology (MIT Manipal)|Manipal, Karnataka|manipal
Christ University|Bengaluru, Karnataka|christ
Jain University|Bengaluru, Karnataka|jain deemed
PES University|Bengaluru, Karnataka|pesu
RV College of Engineering (RVCE)|Bengaluru, Karnataka|
RV University|Bengaluru, Karnataka|
BMS College of Engineering (BMSCE)|Bengaluru, Karnataka|
BMS Institute of Technology and Management (BMSIT)|Bengaluru, Karnataka|
M. S. Ramaiah Institute of Technology (MSRIT)|Bengaluru, Karnataka|ramaiah
M. S. Ramaiah University of Applied Sciences|Bengaluru, Karnataka|ramaiah
Dayananda Sagar College of Engineering (DSCE)|Bengaluru, Karnataka|
Dayananda Sagar University|Bengaluru, Karnataka|
REVA University|Bengaluru, Karnataka|
Presidency University, Bengaluru|Bengaluru, Karnataka|
Alliance University|Bengaluru, Karnataka|
CMR University|Bengaluru, Karnataka|
CMR Institute of Technology|Bengaluru, Karnataka|cmrit
New Horizon College of Engineering|Bengaluru, Karnataka|nhce
Sir M. Visvesvaraya Institute of Technology|Bengaluru, Karnataka|
Nitte Meenakshi Institute of Technology (NMIT)|Bengaluru, Karnataka|
Bangalore Institute of Technology (BIT)|Bengaluru, Karnataka|
Siddaganga Institute of Technology (SIT Tumkur)|Tumakuru, Karnataka|
National Institute of Engineering (NIE)|Mysuru, Karnataka|
JSS Science and Technology University (SJCE)|Mysuru, Karnataka|
JSS Academy of Higher Education and Research|Mysuru, Karnataka|
KLE Technological University|Hubballi, Karnataka|bvb
Nitte (Deemed to be University)|Mangaluru, Karnataka|nmamit
Yenepoya University|Mangaluru, Karnataka|
St. Joseph's University, Bengaluru|Bengaluru, Karnataka|
Mount Carmel College|Bengaluru, Karnataka|
Kristu Jayanti College|Bengaluru, Karnataka|
Amrita Vishwa Vidyapeetham, Bengaluru|Bengaluru, Karnataka|amrita
International Institute of Information Technology Dharwad|Dharwad, Karnataka|
Osmania University|Hyderabad, Telangana|ou
Jawaharlal Nehru Technological University Hyderabad (JNTUH)|Hyderabad, Telangana|jntu
Kakatiya University|Warangal, Telangana|
Professor Jayashankar Telangana State Agricultural University|Hyderabad, Telangana|pjtsau
NALSAR University of Law|Hyderabad, Telangana|
Chaitanya Bharathi Institute of Technology (CBIT)|Hyderabad, Telangana|
Vasavi College of Engineering|Hyderabad, Telangana|
VNR Vignana Jyothi Institute of Engineering and Technology (VNR VJIET)|Hyderabad, Telangana|
Gokaraju Rangaraju Institute of Engineering and Technology (GRIET)|Hyderabad, Telangana|
Mahatma Gandhi Institute of Technology (MGIT)|Hyderabad, Telangana|
CVR College of Engineering|Hyderabad, Telangana|
Sreenidhi Institute of Science and Technology|Hyderabad, Telangana|snist
Maturi Venkata Subba Rao Engineering College (MVSR)|Hyderabad, Telangana|
Muffakham Jah College of Engineering and Technology|Hyderabad, Telangana|mjcet
Keshav Memorial Institute of Technology (KMIT)|Hyderabad, Telangana|
CMR College of Engineering and Technology|Hyderabad, Telangana|cmrcet
Malla Reddy University|Hyderabad, Telangana|
Mahindra University|Hyderabad, Telangana|ecole centrale
Woxsen University|Hyderabad, Telangana|
Anurag University|Hyderabad, Telangana|
ICFAI Foundation for Higher Education (IFHE)|Hyderabad, Telangana|icfai
BITS Pilani, Hyderabad Campus|Hyderabad, Telangana|bits
Andhra University|Visakhapatnam, Andhra Pradesh|au
Sri Venkateswara University|Tirupati, Andhra Pradesh|svu
Acharya Nagarjuna University|Guntur, Andhra Pradesh|
Jawaharlal Nehru Technological University Kakinada (JNTUK)|Kakinada, Andhra Pradesh|jntu
Jawaharlal Nehru Technological University Anantapur (JNTUA)|Anantapur, Andhra Pradesh|jntu
Acharya N. G. Ranga Agricultural University|Guntur, Andhra Pradesh|angrau
Damodaram Sanjivayya National Law University|Visakhapatnam, Andhra Pradesh|dsnlu
Koneru Lakshmaiah Education Foundation (KL University)|Vijayawada, Andhra Pradesh|kluniversity
GITAM (Gandhi Institute of Technology and Management)|Visakhapatnam, Andhra Pradesh|
Vignan's Foundation for Science, Technology and Research|Guntur, Andhra Pradesh|vignan
VIT-AP University|Amaravati, Andhra Pradesh|vit ap
SRM University AP|Amaravati, Andhra Pradesh|srm ap
Gayatri Vidya Parishad College of Engineering (GVPCE)|Visakhapatnam, Andhra Pradesh|gvp
Anil Neerukonda Institute of Technology and Sciences (ANITS)|Visakhapatnam, Andhra Pradesh|
Velagapudi Ramakrishna Siddhartha Engineering College|Vijayawada, Andhra Pradesh|vr siddhartha
Prasad V. Potluri Siddhartha Institute of Technology|Vijayawada, Andhra Pradesh|pvp
Sri Venkateswara University College of Engineering|Tirupati, Andhra Pradesh|svuce
RGUKT (Rajiv Gandhi University of Knowledge Technologies)|Nuzvid, Andhra Pradesh|iiit nuzvid
Gujarat University|Ahmedabad, Gujarat|
Maharaja Sayajirao University of Baroda (MSU Baroda)|Vadodara, Gujarat|msu
Gujarat Technological University (GTU)|Ahmedabad, Gujarat|
Sardar Patel University|Vallabh Vidyanagar, Gujarat|
Saurashtra University|Rajkot, Gujarat|
Veer Narmad South Gujarat University|Surat, Gujarat|vnsgu
Nirma University|Ahmedabad, Gujarat|
Pandit Deendayal Energy University (PDEU)|Gandhinagar, Gujarat|pdpu
Dhirubhai Ambani University (DA-IICT)|Gandhinagar, Gujarat|daiict
Ahmedabad University|Ahmedabad, Gujarat|
CEPT University|Ahmedabad, Gujarat|
L. D. College of Engineering (LDCE)|Ahmedabad, Gujarat|
Parul University|Vadodara, Gujarat|
Charotar University of Science and Technology (CHARUSAT)|Changa, Gujarat|
Ganpat University|Mehsana, Gujarat|
Marwadi University|Rajkot, Gujarat|
Navrachana University|Vadodara, Gujarat|
Anand Agricultural University|Anand, Gujarat|
Gujarat National Law University (GNLU)|Gandhinagar, Gujarat|
National Institute of Design (NID)|Ahmedabad, Gujarat|
Birla Vishvakarma Mahavidyalaya (BVM)|Vallabh Vidyanagar, Gujarat|
Sarvajanik College of Engineering and Technology (SCET)|Surat, Gujarat|
University of Rajasthan|Jaipur, Rajasthan|
Rajasthan Technical University (RTU)|Kota, Rajasthan|
Jai Narain Vyas University|Jodhpur, Rajasthan|jnvu
Mohanlal Sukhadia University|Udaipur, Rajasthan|mlsu
Maharshi Dayanand Saraswati University|Ajmer, Rajasthan|mdsu
Birla Institute of Technology and Science, Pilani (BITS Pilani)|Pilani, Rajasthan|bits
The LNM Institute of Information Technology (LNMIIT)|Jaipur, Rajasthan|
Manipal University Jaipur|Jaipur, Rajasthan|muj
JECRC University|Jaipur, Rajasthan|
Poornima University|Jaipur, Rajasthan|
Mody University of Science and Technology|Lakshmangarh, Rajasthan|
Banasthali Vidyapith|Banasthali, Rajasthan|
National Law University, Jodhpur (NLU Jodhpur)|Jodhpur, Rajasthan|nluj
MBM University|Jodhpur, Rajasthan|mbm engineering college
Panjab University|Chandigarh, Chandigarh|pu
Punjab Engineering College (PEC)|Chandigarh, Chandigarh|
Chandigarh College of Engineering and Technology (CCET)|Chandigarh, Chandigarh|
Punjabi University|Patiala, Punjab|
Guru Nanak Dev University (GNDU)|Amritsar, Punjab|
I. K. Gujral Punjab Technical University (IKGPTU)|Kapurthala, Punjab|ptu
Punjab Agricultural University (PAU)|Ludhiana, Punjab|
Thapar Institute of Engineering and Technology|Patiala, Punjab|tiet thapar
Guru Nanak Dev Engineering College (GNDEC)|Ludhiana, Punjab|
Lovely Professional University (LPU)|Phagwara, Punjab|
Chandigarh University (CU)|Mohali, Punjab|
Chitkara University|Rajpura, Punjab|
Rajiv Gandhi National University of Law (RGNUL)|Patiala, Punjab|
Kurukshetra University|Kurukshetra, Haryana|
Maharshi Dayanand University (MDU)|Rohtak, Haryana|
Guru Jambheshwar University of Science and Technology (GJUST)|Hisar, Haryana|
Deenbandhu Chhotu Ram University of Science and Technology (DCRUST)|Murthal, Haryana|
J. C. Bose University of Science and Technology, YMCA|Faridabad, Haryana|ymca
Chaudhary Charan Singh Haryana Agricultural University (HAU)|Hisar, Haryana|
Ashoka University|Sonipat, Haryana|
O. P. Jindal Global University|Sonipat, Haryana|jgu
SRM University, Delhi-NCR|Sonipat, Haryana|srm sonepat
Manav Rachna University|Faridabad, Haryana|
Amity University Gurugram|Gurugram, Haryana|
The NorthCap University|Gurugram, Haryana|ncu
BML Munjal University|Gurugram, Haryana|
K.R. Mangalam University|Gurugram, Haryana|
Delhi Technological University (DTU)|New Delhi, Delhi|dce
Netaji Subhas University of Technology (NSUT)|New Delhi, Delhi|nsit
Indira Gandhi Delhi Technical University for Women (IGDTUW)|New Delhi, Delhi|
Guru Gobind Singh Indraprastha University (GGSIPU)|New Delhi, Delhi|ipu
Dr. B. R. Ambedkar University Delhi (AUD)|New Delhi, Delhi|
Jamia Hamdard|New Delhi, Delhi|
Delhi Pharmaceutical Sciences and Research University (DPSRU)|New Delhi, Delhi|
National Law University Delhi (NLU Delhi)|New Delhi, Delhi|
Maharaja Agrasen Institute of Technology (MAIT)|New Delhi, Delhi|
Bharati Vidyapeeth's College of Engineering, New Delhi (BVCOE)|New Delhi, Delhi|
Bhagwan Parshuram Institute of Technology (BPIT)|New Delhi, Delhi|
Guru Tegh Bahadur Institute of Technology (GTBIT)|New Delhi, Delhi|
Maharaja Surajmal Institute of Technology (MSIT)|New Delhi, Delhi|
Indian Agricultural Research Institute (IARI)|New Delhi, Delhi|pusa
National Institute of Fashion Technology Delhi (NIFT Delhi)|New Delhi, Delhi|nift
School of Planning and Architecture Delhi (SPA Delhi)|New Delhi, Delhi|
St. Stephen's College|New Delhi, Delhi|du
Hindu College|New Delhi, Delhi|du
Miranda House|New Delhi, Delhi|du
Lady Shri Ram College for Women (LSR)|New Delhi, Delhi|du
Shri Ram College of Commerce (SRCC)|New Delhi, Delhi|du
Hansraj College|New Delhi, Delhi|du
Kirori Mal College|New Delhi, Delhi|du kmc
Ramjas College|New Delhi, Delhi|du
Sri Venkateswara College|New Delhi, Delhi|du
Shaheed Sukhdev College of Business Studies (SSCBS)|New Delhi, Delhi|du
Keshav Mahavidyalaya|New Delhi, Delhi|du
Acharya Narendra Dev College|New Delhi, Delhi|du andc
Deen Dayal Upadhyaya College|New Delhi, Delhi|du
Atma Ram Sanatan Dharma College (ARSD)|New Delhi, Delhi|du
Gargi College|New Delhi, Delhi|du
University of Lucknow|Lucknow, Uttar Pradesh|lucknow university
Dr. A. P. J. Abdul Kalam Technical University (AKTU)|Lucknow, Uttar Pradesh|uptu
Chhatrapati Shahu Ji Maharaj University (CSJMU)|Kanpur, Uttar Pradesh|kanpur university
Deen Dayal Upadhyaya Gorakhpur University|Gorakhpur, Uttar Pradesh|
Chaudhary Charan Singh University (CCSU)|Meerut, Uttar Pradesh|
Mahatma Jyotiba Phule Rohilkhand University|Bareilly, Uttar Pradesh|
Dr. Ram Manohar Lohiya Avadh University|Ayodhya, Uttar Pradesh|
Bundelkhand University|Jhansi, Uttar Pradesh|
Harcourt Butler Technical University (HBTU)|Kanpur, Uttar Pradesh|hbti
Institute of Engineering and Technology Lucknow (IET Lucknow)|Lucknow, Uttar Pradesh|
Kamla Nehru Institute of Technology (KNIT)|Sultanpur, Uttar Pradesh|
Madan Mohan Malaviya University of Technology (MMMUT)|Gorakhpur, Uttar Pradesh|
Dr. Ram Manohar Lohiya National Law University (RMLNLU)|Lucknow, Uttar Pradesh|
Amity University Noida|Noida, Uttar Pradesh|amity
Amity University Lucknow|Lucknow, Uttar Pradesh|amity
Shiv Nadar Institution of Eminence|Greater Noida, Uttar Pradesh|snu shiv nadar university
Bennett University|Greater Noida, Uttar Pradesh|
Sharda University|Greater Noida, Uttar Pradesh|
Galgotias University|Greater Noida, Uttar Pradesh|
Galgotias College of Engineering and Technology|Greater Noida, Uttar Pradesh|gcet
Jaypee Institute of Information Technology (JIIT)|Noida, Uttar Pradesh|
GL Bajaj Institute of Technology and Management|Greater Noida, Uttar Pradesh|
Noida Institute of Engineering and Technology (NIET)|Greater Noida, Uttar Pradesh|
JSS Academy of Technical Education, Noida|Noida, Uttar Pradesh|jssate
ABES Engineering College|Ghaziabad, Uttar Pradesh|
KIET Group of Institutions|Ghaziabad, Uttar Pradesh|
Ajay Kumar Garg Engineering College (AKGEC)|Ghaziabad, Uttar Pradesh|
GLA University|Mathura, Uttar Pradesh|
Integral University|Lucknow, Uttar Pradesh|
Babu Banarasi Das University|Lucknow, Uttar Pradesh|bbd
Shri Ramswaroop Memorial University|Lucknow, Uttar Pradesh|
Noida International University|Greater Noida, Uttar Pradesh|
Sam Higginbottom University of Agriculture, Technology and Sciences|Prayagraj, Uttar Pradesh|shuats
Patna University|Patna, Bihar|
Aryabhatta Knowledge University|Patna, Bihar|
Chanakya National Law University (CNLU)|Patna, Bihar|
Bihar Agricultural University|Sabour, Bihar|
Ranchi University|Ranchi, Jharkhand|
Birla Institute of Technology, Mesra (BIT Mesra)|Ranchi, Jharkhand|
BIT Sindri|Dhanbad, Jharkhand|
National University of Study and Research in Law (NUSRL)|Ranchi, Jharkhand|
Utkal University|Bhubaneswar, Odisha|
Biju Patnaik University of Technology (BPUT)|Rourkela, Odisha|
Berhampur University|Berhampur, Odisha|
Sambalpur University|Sambalpur, Odisha|
Kalinga Institute of Industrial Technology (KIIT)|Bhubaneswar, Odisha|kiit university
Siksha 'O' Anusandhan (SOA University)|Bhubaneswar, Odisha|iter
Centurion University of Technology and Management|Bhubaneswar, Odisha|cutm
Odisha University of Agriculture and Technology (OUAT)|Bhubaneswar, Odisha|
Veer Surendra Sai University of Technology (VSSUT)|Burla, Odisha|
College of Engineering and Technology Bhubaneswar (OUTR)|Bhubaneswar, Odisha|cet bhubaneswar
National Law University Odisha (NLUO)|Cuttack, Odisha|
Gauhati University|Guwahati, Assam|
Dibrugarh University|Dibrugarh, Assam|
Cotton University|Guwahati, Assam|
Assam Engineering College|Guwahati, Assam|
Assam Don Bosco University|Guwahati, Assam|
Kaziranga University|Jorhat, Assam|
Jorhat Engineering College|Jorhat, Assam|
National Law University and Judicial Academy, Assam|Guwahati, Assam|nluja
University of Jammu|Jammu, Jammu and Kashmir|
University of Kashmir|Srinagar, Jammu and Kashmir|
Shri Mata Vaishno Devi University (SMVDU)|Katra, Jammu and Kashmir|
Islamic University of Science and Technology|Awantipora, Jammu and Kashmir|iust
Himachal Pradesh University|Shimla, Himachal Pradesh|hpu
Jaypee University of Information Technology (JUIT)|Waknaghat, Himachal Pradesh|
Shoolini University|Solan, Himachal Pradesh|
Uttarakhand Technical University|Dehradun, Uttarakhand|
Kumaun University|Nainital, Uttarakhand|
G. B. Pant University of Agriculture and Technology|Pantnagar, Uttarakhand|
University of Petroleum and Energy Studies (UPES)|Dehradun, Uttarakhand|
Graphic Era University|Dehradun, Uttarakhand|
DIT University|Dehradun, Uttarakhand|
Devi Ahilya Vishwavidyalaya (DAVV)|Indore, Madhya Pradesh|
Rajiv Gandhi Proudyogiki Vishwavidyalaya (RGPV)|Bhopal, Madhya Pradesh|
Barkatullah University|Bhopal, Madhya Pradesh|
Jiwaji University|Gwalior, Madhya Pradesh|
Rani Durgavati Vishwavidyalaya|Jabalpur, Madhya Pradesh|
Shri Govindram Seksaria Institute of Technology and Science (SGSITS)|Indore, Madhya Pradesh|
Jabalpur Engineering College|Jabalpur, Madhya Pradesh|jec
Medi-Caps University|Indore, Madhya Pradesh|medicaps
Acropolis Institute of Technology and Research|Indore, Madhya Pradesh|
Lakshmi Narain College of Technology (LNCT)|Bhopal, Madhya Pradesh|
Vellore Institute of Technology Bhopal (VIT Bhopal)|Bhopal, Madhya Pradesh|vit bhopal
National Law Institute University (NLIU)|Bhopal, Madhya Pradesh|
Madhav Institute of Technology and Science (MITS)|Gwalior, Madhya Pradesh|
Pt. Ravishankar Shukla University|Raipur, Chhattisgarh|
Chhattisgarh Swami Vivekanand Technical University (CSVTU)|Bhilai, Chhattisgarh|
Hidayatullah National Law University (HNLU)|Raipur, Chhattisgarh|
Bhilai Institute of Technology|Durg, Chhattisgarh|
Goa University|Taleigao, Goa|
BITS Pilani, K K Birla Goa Campus|Zuarinagar, Goa|bits goa
Goa College of Engineering|Ponda, Goa|
Maharashtra National Law University Mumbai (MNLU)|Mumbai, Maharashtra|
National Institute of Pharmaceutical Education and Research (NIPER Mohali)|Mohali, Punjab|
Indian Maritime University|Chennai, Tamil Nadu|
National Institute of Fashion Technology Mumbai (NIFT Mumbai)|Mumbai, Maharashtra|nift
National Institute of Fashion Technology Bengaluru (NIFT Bengaluru)|Bengaluru, Karnataka|nift
National Institute of Fashion Technology Hyderabad (NIFT Hyderabad)|Hyderabad, Telangana|nift
National Institute of Fashion Technology Chennai (NIFT Chennai)|Chennai, Tamil Nadu|nift
Srishti Manipal Institute of Art, Design and Technology|Bengaluru, Karnataka|srishti
Pearl Academy|New Delhi, Delhi|`;

const STOP = new Set(['of', 'and', 'the', 'for', 'in', 'at', 'de']);
function acronym(name) {
  const base = name.replace(/\(.*?\)/g, ' ').replace(/[^A-Za-z ]/g, ' ');
  return base.split(/\s+/).filter(w => w && !STOP.has(w.toLowerCase())).map(w => w[0]).join('').toLowerCase();
}

export const INSTITUTIONS = RAW.split('\n')
  .map(line => line.split('|'))
  .filter(([name, place]) => name && place && !name.includes('?'))
  .map(([name, place, extra = '']) => {
    const n = name.trim();
    return { name: n, place: place.trim(), keys: `${n} ${place} ${extra} ${acronym(n)}`.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ') };
  });
