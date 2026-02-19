const STORAGE_KEY = 'png-metadata-settings';

function loadSettings() {
  const saved = GM_getValue(STORAGE_KEY, {});
  Object.entries(settings).forEach(([key, config]) => {
    if (saved[key] && config.values.includes(saved[key]))
      config.currentValue = saved[key];
  });
}

function saveSettings() {
  const toSave = {};
  Object.entries(settings).forEach(([key, config]) => {
    toSave[key] = config.currentValue;
  });
  GM_setValue(STORAGE_KEY, toSave);
}

export const settings = {
  displaySide: {
    currentValue: 'left',
    values: ['left', 'right'],
    onChange: value => {
      document.body.classList.remove('text-chunks-left', 'text-chunks-right');
      document.body.classList.add(`text-chunks-${value}`);
    }
  }
};

export default function displaySettings() {
  let isSettingsOpen = false;

  const button = document.createElement('div');
  button.id = 'png-text-button';
  button.classList.add('settings-button');
  button.textContent = 'settings';

  const container = document.createElement('div');
  container.id = 'png-chunks-settings';

  button.addEventListener('click', () => {
    container.classList.toggle('active');
    isSettingsOpen = !isSettingsOpen;
  });

  loadSettings();

  Object.entries(settings).forEach(([key, config]) => {
    const wrapper = document.createElement('div');
    wrapper.classList.add('setting-item');

    const label = document.createElement('label');
    label.textContent = key;
    label.setAttribute('for', `setting-${key}`);

    const select = document.createElement('select');
    select.id = `setting-${key}`;

    config.values.forEach(value => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;

      if (value === config.currentValue) option.selected = true;

      select.appendChild(option);
    });

    select.addEventListener('change', e => {
      const newValue = e.target.value;
      config.currentValue = newValue;
      if (typeof config.onChange === 'function') config.onChange(newValue);
      saveSettings();
    });

    wrapper.appendChild(label);
    wrapper.appendChild(select);
    container.appendChild(wrapper);

    if (typeof config.onChange === 'function') config.onChange(config.currentValue);
  });

  document
    .getElementById('metadata-preview-buttons')
    .appendChild(button);
  document.body.appendChild(container);
}
