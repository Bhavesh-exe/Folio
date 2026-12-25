// Editable examples appear only on the local Vite server at /?draft=1.
const samples = {
  education: "Expected graduation 2028 · Data structures, database systems, probability and statistics",
  certificate: "Machine Learning Specialization · DeepLearning.AI",
};
const sample = (value: string) =>
  `<p class="sample"><strong>Sample · verify before publishing</strong> ${value}</p>`;

export function studentSections(draft: boolean) {
  return `
  <div class="student">
    <section id="garage" aria-labelledby="garage-title">
      <h2 id="garage-title">Tech stack</h2>
      <div class="garage-inner">
        <div class="garage-visual" aria-hidden="true">
          <div class="wheel"><img src="/steering.webp" width="1080" height="720" fetchpriority="low" alt=""></div>
        </div>
        <dl class="stack-map">
          <div class="stack-group"><dt>Programming</dt><dd><ul><li>Python</li><li>C</li><li>C++</li><li>TypeScript</li></ul></dd></div>
          <div class="stack-group"><dt>Machine learning</dt><dd><ul><li>Classification</li><li>Regression</li><li>Clustering</li><li>Depth estimation</li></ul></dd></div>
          <div class="stack-group"><dt>Data &amp; experiments</dt><dd><ul><li>pandas</li><li>NumPy</li><li>scikit-learn</li><li>Jupyter</li></ul></dd></div>
          <div class="stack-group"><dt>Building &amp; sharing</dt><dd><ul><li>Git</li><li>GitHub</li><li>Gradio</li><li>Streamlit</li></ul></dd></div>
        </dl>
      </div>
    </section>
    <section id="academy" aria-labelledby="academy-title">
      <div class="section-label">Education</div>
      <h2 id="academy-title">Race Academy</h2>
      <h3>B.Tech in Computer Science and Engineering</h3>
      <p>Poornima College of Engineering<br>Jaipur, India · Third year</p>
      <p>My machine learning notebooks cover regression and classification. I use Gradio to try different inputs and inspect the predictions.</p>
      ${draft ? sample(samples.education) + sample(samples.certificate) : ""}
    </section>
  </div>`;
}
