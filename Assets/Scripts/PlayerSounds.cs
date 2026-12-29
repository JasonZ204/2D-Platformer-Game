using UnityEngine;

// Put this on the player
[RequireComponent(typeof(AudioSource))]
public class PlayerSounds : MonoBehaviour
{
    [SerializeField] private AudioClip jumpClip;
    [SerializeField] private AudioClip dashClip;
    [SerializeField] private AudioClip winClip;
    [SerializeField] private AudioClip runClip;
    [SerializeField] private AudioClip landClip;

    [Header("Volumes")]
    [SerializeField, Range(0f, 1f)] private float jumpVolume = 1f;
    [SerializeField, Range(0f, 1f)] private float dashVolume = 1f;
    [SerializeField, Range(0f, 1f)] private float winVolume = 1f;
    [SerializeField, Range(0f, 1f)] private float runVolume = 1f;
    [SerializeField, Range(0f, 1f)] private float landVolume = 1f;


    [Header("Landing")]
    [SerializeField] private float maxFallDistance = 8f;   // fall that gives full volume
    [SerializeField, Range(0f, 1f)] private float quietestLanding = 0.2f;

    private AudioSource source, runSource;
    private float peakY;
    private Rigidbody2D body;
    private ContactFilter2D groundFilter;
    private float lastX, airTime;

    private void Awake()
    {
        source = GetComponent<AudioSource>();
        body = GetComponent<Rigidbody2D>();
        groundFilter.useTriggers = false;
        groundFilter.SetNormalAngle(45f, 135f);   // only surfaces under the feet
        lastX = transform.position.x;
        peakY = transform.position.y;

        // A second Audio Source just for running, so it can be stopped on its own
        runSource = gameObject.AddComponent<AudioSource>();
        runSource.clip = runClip;
        runSource.loop = true;
        runSource.playOnAwake = false;
        runSource.outputAudioMixerGroup = source.outputAudioMixerGroup;
        runSource.volume = source.volume * runVolume;
    }

    private void Update()
    {
        // FixedUpdate doesn't run while paused, so stop the running sound here
        if (Time.timeScale == 0f) runSource.Stop();
    }

    private void FixedUpdate()
    {
        bool grounded = body.IsTouching(groundFilter);
        bool moving = Mathf.Abs(transform.position.x - lastX) > 0.01f;
        lastX = transform.position.x;

        // Landing: back on the ground after really being in the air
        if (grounded && airTime > 0.15f)
        {
            float fall = peakY - transform.position.y;
            float strength = Mathf.Lerp(quietestLanding, 1f, fall / maxFallDistance);
            Play(landClip, landVolume * strength);
        }

        // Remember the highest point reached while in the air
        peakY = grounded ? transform.position.y : Mathf.Max(peakY, transform.position.y);
        airTime = grounded ? 0f : airTime + Time.fixedDeltaTime;

        // Running: loop only while moving on the ground
        runSource.volume = source.volume * runVolume;
        if (grounded && moving)
        {
            if (!runSource.isPlaying && runClip != null) runSource.Play();
        }
        else
        {
            runSource.Stop();
        }
    }

    public void PlayJump() => Play(jumpClip, jumpVolume);
    public void PlayDash() => Play(dashClip, dashVolume);
    public void PlayWin() => Play(winClip, winVolume);

    private void Play(AudioClip clip, float volume)
    {
        if (clip != null) source.PlayOneShot(clip, volume);
    }
}